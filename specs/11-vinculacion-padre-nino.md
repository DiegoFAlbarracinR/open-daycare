# SPEC 11 — Vinculación padre-hijo: invitaciones, correo y registro

> **Estado:** Implementado
> **Depende de:** SPEC 05, SPEC 08, SPEC 09
> **Fecha:** 2026-12-17
> **Objetivo:** Conectar el modal de vincular padre a una Server Action que genera un código de invitación, guarda la invitación en Supabase, envía un correo con resend.com, y hacer funcional la página de activación de cuenta para que el padre acepte la invitación, cree su usuario y se vincule automáticamente al niño.

## Por qué existe este spec

SPEC 05 dejó el modal `VincularPadre` como maqueta estática con código y vencimiento hardcodeados, y SPEC 03 dejó `app/activar-cuenta/page.tsx` como formulario decorativo. Este spec cierra el ciclo completo: el staff genera invitaciones reales con códigos alfanuméricos de 5 caracteres, se envía un correo al padre, y el padre acepta la invitación registrándose en el sistema.

## Alcance

**Incluye:**

- Crear enums `relationship_type` (`father`, `mother`, `guardian`) e `invitation_status` (`pending`, `accepted`, `expired`, `cancelled`).
- Crear tabla `invitations` con columnas: `id` (uuid PK), `child_id` (uuid FK → children), `invited_by` (uuid FK → users), `full_name` (text), `email` (text), `relationship` (relationship_type), `code` (text UNIQUE), `status` (invitation_status default `pending`), `expires_at` (timestamptz), `accepted_at` (timestamptz nullable), `created_at` (timestamptz). RLS habilitado.
- Crear tabla `parent_children` con columnas: `id` (uuid PK), `parent_id` (uuid FK → users), `child_id` (uuid FK → children), `relationship` (relationship_type), `created_at` (timestamptz). UNIQUE(`parent_id`, `child_id`). RLS habilitado.
- `app/(app)/kids/[id]/actions.ts` (o archivo de Server Actions para invitaciones): `createInvitationAction(formData)` — genera código alfanumérico de 5 caracteres, inserta en `invitations` con `expires_at = now() + 7 days`, envía correo con resend.com y retorna resultado.
- `components/vincular-padre.tsx`: convertir el componente a funcional — los inputs se vuelven controlados, "Enviar invitación" llama a `createInvitationAction`, muestra feedback de éxito/error, cierra el modal en éxito.
- `app/activar-cuenta/actions.ts`: `activateAction(formData)` — lee el código de invitación del form, valida que exista y no haya expirado, llama a `supabase.auth.signUp()` con el email y password del padre, crea la fila en `public.users` (role `parent`, status `active`, `full_name` de la invitación, `daycare_id` heredado del staff que invitó), crea la fila en `parent_children`, marca la invitación como `accepted` con `accepted_at = now()`, y redirige a `/`.
- `app/activar-cuenta/page.tsx`: convertir a funcional — el código se lee desde un query param `?code=7K4P9` (proporcionado en el enlace del correo), se consulta la invitación en el servidor para prellenar email y datos del niño, el formulario tiene inputs controlados, y el submit llama a `activateAction`.
- `lib/invitation.ts`: helper `generateInvitationCode()` (5 chars alfanuméricos), mapeo de `relationship_type` a etiquetas UI (`father` → "Papá", `mother` → "Mamá", `guardian` → "Tutor/a").
- `lib/resend.ts`: wrapper para enviar correo con `resend`, función `sendInvitationEmail({ email, fullName, code, childName, daycareName })` con email en texto plano.
- Variable de entorno `RESEND_API_KEY` en `.env.local` (el usuario la configurará; el código debe manejar el caso de que no exista sin crash).
- Eliminar `lib/auth-data.ts` (los fixtures de invitación ya no son necesarios; la activación lee datos reales de la DB).
- QA visual: captura en `.playwright-mcp/invitacion-envio.png` del modal enviando, y `.playwright-mcp/activar-cuenta-real.png` de la activación.

**Fuera de alcance (para specs futuras):**

- Reenviar invitación expirada.
- Cancelar invitaciones manualmente.
- Página de "olvidé mi contraseña" funcional.
- Feed de familia funcional (`familia-feed`).
- Página de cuenta del padre funcional (`familia-cuenta`).
- Responsive/mobile, dark mode e i18n.
- Validación compleja de password (longitud, caracteres).
- Múltiples niños vinculados al mismo correo en una sola activación.

## Modelo de datos

### Enums nuevos

```sql
CREATE TYPE relationship_type AS ENUM ('father', 'mother', 'guardian');
CREATE TYPE invitation_status AS ENUM ('pending', 'accepted', 'expired', 'cancelled');
```

### Tabla `invitations`

```sql
CREATE TABLE invitations (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id     uuid NOT NULL REFERENCES children(id),
  invited_by   uuid NOT NULL REFERENCES users(id),
  full_name    text NOT NULL,
  email        text NOT NULL,
  relationship relationship_type NOT NULL,
  code         text UNIQUE NOT NULL,
  status       invitation_status NOT NULL DEFAULT 'pending',
  expires_at   timestamptz NOT NULL,
  accepted_at  timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
```

Índice: `CREATE INDEX idx_invitations_code ON invitations(code);`

### Tabla `parent_children`

```sql
CREATE TABLE parent_children (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id    uuid NOT NULL REFERENCES users(id),
  child_id     uuid NOT NULL REFERENCES children(id),
  relationship relationship_type NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (parent_id, child_id)
);
```

### Mapeo relationship_type → UI

```ts
const RELATIONSHIP_LABELS: Record<string, string> = {
  father: "Papá",
  mother: "Mamá",
  guardian: "Tutor/a",
};
```

### Mapeo UI → relationship_type (modal → DB)

```ts
const RELATIONSHIP_VALUES: Record<string, string> = {
  Mamá: "mother",
  Papá: "father",
  "Tutor/a": "guardian",
};
```

### Generación de código

```ts
function generateInvitationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}
```

### Tipo para el form de activación

```ts
type ActivateResult =
  | { success: true }
  | { success: false; error: string };
```

## Plan de implementación

1. **Migración: enums + tabla invitations.** Crear `supabase/migrations/006_create_invitations_and_enums.sql` como archivo en el proyecto (control de versiones), con `CREATE TYPE relationship_type`, `CREATE TYPE invitation_status`, `CREATE TABLE invitations`, índices, RLS habilitado y policy para `authenticated`. Aplicar con `supabase_apply_migration`. Verificar: archivo existe en `supabase/migrations/`, tabla y enums visibles.

2. **Migración: tabla parent_children.** Crear `supabase/migrations/007_create_parent_children.sql` como archivo en el proyecto (control de versiones), con `CREATE TABLE parent_children`, UNIQUE constraint, RLS habilitado y policy para `authenticated`. Aplicar con `supabase_apply_migration`. Verificar: archivo existe en `supabase/migrations/`, tabla visible.

3. **RLS policies detalladas.** Crear policies: staff puede INSERT/SELECT en `invitations`; el invitado puede SELECT solo su invitación por código; staff puede INSERT en `parent_children`; parent puede SELECT sus propias relaciones. Verificar: policies visibles con query a `pg_policies`.

4. **`lib/invitation.ts`:** helpers `generateInvitationCode()`, `RELATIONSHIP_LABELS`, `RELATIONSHIP_VALUES`. Verificar: `npx tsc --noEmit`, tests manuales de generación de código.

5. **`lib/resend.ts`:** wrapper `sendInvitationEmail()` con fetch a `https://api.resend.com/emails`, headers `{ Authorization: Bearer ${process.env.RESEND_API_KEY}, 'Content-Type': application/json' }`, body con `from`, `to`, `subject` y `text` (sin HTML). Manejar el caso de que `RESEND_API_KEY` no exista devolviendo `{ error: "RESEND_API_KEY no configurada" }` sin lanzar. Verificar: archivo existe, `npx tsc --noEmit`.

6. **Server Action `createInvitationAction`.** Crear `app/(app)/kids/[id]/actions.ts` con `"use server"`, función `createInvitationAction(formData: FormData)` que: valida campos, obtiene el usuario autenticado como `invited_by`, genera código, inserta en `invitations`, llama a `sendInvitationEmail()`, y retorna `{ success: true }` o `{ success: false, error }`. Verificar: `npx tsc --noEmit`.

7. **`components/vincular-padre.tsx` funcional.** Añadir `useRef` al form, inputs controlados con `useState`, `formAction={createInvitationAction}`, feedback visual de éxito/error (mensaje debajo del botón), cerrar modal en éxito. Verificar: el modal envía datos, muestra feedback, cierra al éxito.

8. **`app/activar-cuenta/actions.ts`.** Server Action `activateAction(formData: FormData)` que: lee `code`, `email`, `password` del form, busca la invitación por código y valida `status = 'pending'` y `expires_at > now()`, llama a `supabase.auth.signUp({ email, password, options: { data: { full_name, daycare_id } } })`, crea fila en `public.users`, crea fila en `parent_children`, actualiza invitación a `accepted`, redirige a `/`. Verificar: `npx tsc --noEmit`.

9. **`app/activar-cuenta/page.tsx` funcional.** Server Component que lee `searchParams.code`, consulta la invitación, si no existe muestra error; si existe prellena email y datos del niño. Inputs controlados (password, confirmación), checkbox de autorización, submit llama a `activateAction`. Verificar: `/activar-cuenta?code=7K4P9` muestra datos del niño, el form funciona.

10. **Eliminar `lib/auth-data.ts`.** Quitar el archivo y sus importadores (`app/activar-cuenta/page.tsx`). Verificar: `npx tsc --noEmit` sin errores.

11. **Variable de entorno.** Documentar en un comentario de `.env.local` la necesidad de `RESEND_API_KEY`. No crear el archivo si no existe.

12. **QA visual y funcional.** Capturas en `.playwright-mcp/invitacion-envio.png` y `.playwright-mcp/activar-cuenta-real.png`. Ejecutar `npm run lint`, `npx tsc --noEmit` y `npm run build`. Verificar: flujo completo desde modal → correo → activación → login como padre → ver solo el feed del niño vinculado.

## Criterios de aceptación

- [x] `supabase/migrations/006_create_invitations_and_enums.sql` existe en el proyecto.
- [x] `supabase/migrations/007_create_parent_children.sql` existe en el proyecto.
- [x] Los enums `relationship_type` e `invitation_status` existen con los valores correctos.
- [x] La tabla `invitations` existe con todas las columnas, FKs, índice en `code`, y RLS habilitado.
- [x] La tabla `parent_children` existe con UNIQUE(`parent_id`, `child_id`) y RLS habilitado.
- [x] `generateInvitationCode()` produce strings de 5 caracteres alfanuméricos sin I, O, 0, 1.
- [x] `sendInvitationEmail()` envía un email de texto plano con asunto, código, y enlace a `/activar-cuenta?code=XXX`.
- [x] `sendInvitationEmail()` no crashea si `RESEND_API_KEY` no está configurada.
- [x] `createInvitationAction` genera un código único, guarda la invitación con `expires_at = now() + 7 días`, y envía el correo.
- [x] El modal `VincularPadre` envía el form, muestra feedback de éxito/error, y cierra al éxito.
- [x] `activateAction` valida que la invitación exista, esté `pending` y no expirada.
- [x] `activateAction` crea el usuario en `auth.users` con `signUp`.
- [x] `activateAction` crea la fila en `public.users` con role `parent`, status `active`, y `daycare_id` del staff invitador.
- [x] `activateAction` crea la fila en `parent_children` vinculando padre e hijo.
- [x] `activateAction` marca la invitación como `accepted` con `accepted_at`.
- [x] `activateAction` redirige a `/` tras activación exitosa.
- [x] `/activar-cuenta?code=XXX` muestra datos del niño y email prellenado desde la invitación real.
- [x] `/activar-cuenta` sin código o con código inválido muestra error amigable.
- [x] `lib/auth-data.ts` ya no existe.
- [x] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.

## Decisiones tomadas y descartadas

- **Sí:** migraciones como archivos `.sql` en `supabase/migrations/` del proyecto. Control de versiones con git; se aplican luego con `supabase_apply_migration`. Nunca DDL directo vía `supabase_execute_sql`.
- **Sí:** código alfanumérico de 5 caracteres sin I, O, 0, 1. Evita confusión visual (I vs 1, O vs 0).
- **Sí:** `expires_at = now() + 7 days`. Coherente con el mockup ("Vence en 7 días").
- **Sí:** email de texto plano con resend. Más simple, el usuario lo pidió así; el HTML visual puede venir después.
- **Sí:** código pasado como query param `?code=XXX` en el enlace del correo. Permite que la página de activación cargue la invitación sin que el padre tenga que copiar y pegar el código.
- **Sí:** `signUp` en lugar de un endpoint custom de registro. Usa Supabase Auth directamente, coherente con SPEC 09.
- **Sí:** `daycare_id` del padre heredado del staff que invitó. El padre pertenece al mismo daycare que el niño al que se vincula.
- **Sí:** `parent_children` con UNIQUE(`parent_id`, `child_id`). Evita duplicados de relación.
- **No:** activación con email + código manual (copiar/pegar). El query param es más fluido; si el padre copia el enlace del correo, va directo.
- **No:** página de "reenviar invitación". Si el correo no llega, el staff puede crear una nueva invitación desde el modal.
- **No:** validación compleja de password. Se puede añadir cuando exista la página de cambio de contraseña.
- **No:** múltiples niños en una sola activación. Un padre con varios hijos necesitará múltiples invitaciones (una por niño).

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Resend API key no configurada en `.env.local` | `sendInvitationEmail()` retorna error sin crashear; el staff ve el feedback en el modal |
| El código generado colisiona con uno existente | `code` tiene constraint UNIQUE en la DB; si hay colisión, reintentar generación (muy improbable con 5 chars) |
| El padre no recibe el correo | El staff puede crear otra invitación desde el modal; el código anterior queda `pending` hasta que expire |
| `signUp` falla si el email ya existe en Supabase Auth | `activateAction` captura el error de Supabase y lo muestra al padre |
| RLS policies bloquean la lectura de invitación por código | Policy de SELECT en `invitations` por código sin auth (o con validación en Server Action) |

## Lo que **no** entra en este spec

- Reenviar invitación expirada.
- Cancelar invitaciones manualmente.
- Página de "olvidé mi contraseña" funcional.
- Feed de familia funcional.
- Página de cuenta del padre funcional.
- Validación compleja de password.
- Múltiples niños en una sola activación.
- Responsive/mobile, dark mode e i18n.

Cada uno, si llega, va en su propio spec.
