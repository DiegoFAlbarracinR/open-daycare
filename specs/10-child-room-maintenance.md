# SPEC 10 — Mantenimiento de niños y salas con Supabase

> **Estado:** Implementado
> **Depende de:** SPEC 02, SPEC 09
> **Fecha:** 2026-12-17
> **Objetivo:** Conectar las pantallas de niños y perfil con datos reales de Supabase (tablas `children` y `rooms`), crear 3 salas por defecto (Soles, Luna, Estrellas) vía migración, y habilitar el CRUD de niños (listar, ver perfil, agregar, editar) contra la base de datos.

## Por qué existe este spec

El SPEC 02 dejó las pantallas `/kids` y `/kids/[id]` funcionando con datos ficticios en `lib/ninos-data.ts`. El SPEC 09 agregó autenticación real. Este spec reemplaza los fixtures por datos reales de Supabase, crea las salas iniciales y hace funcional el alta/edición de niños.

## Alcance

**Incluye:**

- Migración para crear las tablas `rooms` y `children` del esquema DB, con enums `child_status` y FKs correspondientes.
- Migración de seed data: 3 salas por defecto (Soles, Luna, Estrellas) vinculadas al daycare existente. **Sin niños de ejemplo**.
- `room_id` NOT NULL en `children`: cada niño debe tener una sala asignada.
- `app/kids/page.tsx`: listar niños reales desde `children` con JOIN a `rooms`, filtrado por `status = 'active'`, agrupados por sala. Búsqueda funcional por `full_name`.
- `app/kids/[id]/page.tsx`: perfil de un niño específico con datos reales de `children` + `rooms`. Botón "Editar" funcional.
- `app/kids/nuevo/page.tsx`: formulario para agregar nuevo niño (nombre, fecha nacimiento, sala, alergias, notas médicas). Guarda en `children`.
- Server Actions para: `createChild(formData)`, `updateChild(id, formData)`.
- `components/kid-card.tsx`: adaptar para recibir datos reales de Supabase en lugar de fixtures.
- Eliminar `lib/ninos-data.ts` y sus referencias una vez migrado todo a Supabase.
- RLS policies básicas en `rooms` y `children` (staff/admin puede leer/escribir, parent solo lee niños vinculados).

**Fuera de alcance (para specs futuras):**

- Eliminación de niños (soft delete vía `status = 'archived'` se usa internamente pero no hay UI para ello).
- Gestión de salas (agregar/editar/eliminar rooms).
- Vinculación de padres funcional (SPEC futuro).
- Resumen del día funcional.
- Cambio de sala para un niño existente.
- Responsive/mobile.

## Modelo de datos

### Tablas de Supabase (migración)

Enums ya definidos en el esquema DB:
- `child_status`: `active`, `archived`

**`rooms`:**
| Campo | Tipo | Notas |
|---|---|---|
| `id` | `uuid` PK | `gen_random_uuid()` |
| `daycare_id` | `uuid` FK → `daycares` | FK al daycare existente |
| `name` | `text` | Ej. "Soles", "Luna", "Estrellas" |
| `created_at` | `timestamptz` | `now()` |

**`children`:**
| Campo | Tipo | Notas |
|---|---|---|
| `id` | `uuid` PK | `gen_random_uuid()` |
| `room_id` | `uuid` FK → `rooms` | **NOT NULL** |
| `full_name` | `text` | |
| `birth_date` | `date` | |
| `enrolled_at` | `date` | Default `CURRENT_DATE` |
| `medical_notes` | `text` | Nullable |
| `allergy_tags` | `text[]` | Array en inglés, ej. `{peanut, lactose}` |
| `photo_consent` | `boolean` | Default `true` |
| `status` | `child_status` | Default `active` |
| `created_at` | `timestamptz` | `now()` |
| `updated_at` | `timestamptz` | `now()` |

### Seed data (3 salas)

```sql
-- Se asume un daycare con id existente (obtener del primer registro de daycares)
INSERT INTO rooms (daycare_id, name)
SELECT id, 'Soles' FROM daycares LIMIT 1;

INSERT INTO rooms (daycare_id, name)
SELECT id, 'Luna' FROM daycares LIMIT 1;

INSERT INTO rooms (daycare_id, name)
SELECT id, 'Estrellas' FROM daycares LIMIT 1;
```

### Tipos TypeScript (reemplazan `lib/ninos-data.ts`)

```ts
export type ChildFromDB = {
  id: string;
  room_id: string;
  full_name: string;
  birth_date: string; // ISO date
  enrolled_at: string; // ISO date
  medical_notes: string | null;
  allergy_tags: string[] | null;
  photo_consent: boolean;
  status: 'active' | 'archived';
  created_at: string;
  updated_at: string;
};

export type RoomFromDB = {
  id: string;
  daycare_id: string;
  name: string;
  created_at: string;
};

export type ChildWithRoom = ChildFromDB & {
  rooms: { name: string };
};
```

Helpers de UI para traducir alergias y calcular edad:
- `getAllergyLabel(tag: string): string` — `peanut` → "MANÍ", `lactose` → "LACTOSA", `gluten` → "GLUTEN"
- `getAge(birthDate: string): number` — calcula edad desde `birth_date`
- `getInitial(fullName: string): string` — primera letra del nombre

## Plan de implementación

1. **Migración: tablas rooms y children.** Crear migración con `CREATE TYPE child_status`, `CREATE TABLE rooms`, `CREATE TABLE children` con FKs y RLS básico. Verificar: `supabase_apply_migration` sin errores, tablas visibles en el dashboard.

2. **Migración: seed de 3 salas.** Crear migración que inserte Soles, Luna, Estrellas vinculadas al daycare existente. Verificar: query `SELECT * FROM rooms` devuelve 3 filas.

3. **RLS policies.** Crear policies: staff/admin pueden CRUD en `rooms` y `children`; parents solo leen `children` vinculados vía `parent_children`. Verificar: policies visibles con `supabase_execute_sql`.

4. **Eliminar fixtures.** Quitar `lib/ninos-data.ts` y actualizar importadores. Verificar: `npx tsc --noEmit` sin errores de imports rotos.

5. **`app/kids/page.tsx`: lista real.** Server Component que hace `supabase.from('children').select('*, rooms(name)').eq('status', 'active').order('full_name')`. Agrupar por sala, renderizar `KidCard` por niño. Búsqueda funcional: filtrar por `full_name` con `ilike`. Verificar: `/kids` muestra niños reales o mensaje vacío, busca por nombre.

6. **`app/kids/[id]/page.tsx`: perfil real.** Server Component que hace `supabase.from('children').select('*, rooms(name)').eq('id', params.id).single()`. Renderizar perfil con datos reales: edad calculada, sala, alergias traducidas, fecha nacimiento formateada. Si no existe, `notFound()`. Verificar: `/kids/<id-real>` muestra perfil, `/kids/no-existe` da 404.

7. **`app/kids/nuevo/page.tsx`: agregar niño.** Formulario cliente (`"use client"`) con campos: nombre completo, fecha nacimiento, selector de sala, alergias (input libre, convertir a tags en inglés), notas médicas. Server Action `createChild(formData)` inserta en `children`. Verificar: formulario guarda, redirige a `/kids`, niño aparece en lista.

8. **Editar niño.** Reutilizar formulario de agregar en modo edición. Server Action `updateChild(id, formData)` actualiza registro. Botón "Editar" en perfil lleva a `/kids/[id]/editar`. Verificar: edición guarda cambios, perfil refleja datos actualizados.

9. **QA visual.** Capturas en `.playwright-mcp/kids-list-db.png`, `.playwright-mcp/kids-profile-db.png`, `.playwright-mcp/kids-new.png`. Ejecutar `npm run lint`, `npx tsc --noEmit`, `npm run build`. Verificar: sin errores, UI coincide con mockups.

## Criterios de aceptación

- [x] La migración crea `rooms` y `children` con tipos, FKs y RLS correctos.
- [x] Existen exactamente 3 salas: Soles, Luna, Estrellas.
- [x] No hay niños de ejemplo en la tabla `children`.
- [x] `room_id` en `children` es NOT NULL.
- [x] `/kids` lista niños activos agrupados por sala con nombre real de la sala.
- [x] El buscador filtra por nombre (case-insensitive).
- [x] `/kids/[id]` muestra perfil con datos reales: nombre, edad calculada, sala, fecha nacimiento, alergias traducidas, notas médicas.
- [x] `/kids/[id]` con ID inexistente devuelve 404.
- [x] "Volver a Niños" navega a `/kids`.
- [x] "Editar" en perfil lleva a `/kids/[id]/editar` con formulario pre-llenado.
- [x] `/kids/nuevo` muestra formulario de agregar niño con selector de sala.
- [x] Agregar niño crea registro en `children` y redirige a `/kids`.
- [x] Editar niño actualiza registro y redirige al perfil.
- [x] `lib/ninos-data.ts` ya no existe.
- [x] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.

## Decisiones tomadas y descartadas

- **Sí:** `room_id` NOT NULL en `children`. Cada niño debe tener sala desde el alta.
- **Sí:** 3 salas fijas (Soles, Luna, Estrellas) como seed data. Nombres en español, persistidos tal cual.
- **Sí:** `allergy_tags` como `text[]` de Postgres. Valores en inglés (peanut, lactose, gluten); UI traduce a español.
- **Sí:** Reutilizar el formulario de agregar para editar, diferenciando por modo (new vs edit).
- **No:** UI para eliminar/archivar niños. Se usa `status = 'archived'` internamente pero no hay botón visible.
- **No:** Gestión de salas (agregar/editar/eliminar rooms). Las 3 salas son fijas por ahora.
- **No:** Cambio de sala para un niño existente en esta iteración.
- **Sí:** Eliminar `lib/ninos-data.ts` una vez migrado todo a Supabase. Los fixtures ya no sirven.
- **Sí:** RLS básico: staff/admin CRUD completo, parents solo lectura de niños vinculados.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| No hay daycare existente en la DB para las FKs de rooms | La migración de seed valida que exista al menos un daycare; si no, falla con error claro. |
| `allergy_tags` en inglés vs UI en español causa confusión | Helper `getAllergyLabel()` centraliza la traducción; documentar convención en el código. |
| Búsqueda con `ilike` puede ser lenta con muchos niños | Índices en `full_name` si crece; por ahora con <100 niños no es problema. |
| RLS policies mal configuradas bloquean lectura | Verificar con queries de prueba como staff y como parent. |

## Lo que **no** entra en este spec

- Gestión de salas (agregar/editar/eliminar rooms).
- Eliminación de niños desde la UI.
- Vinculación de padres funcional.
- Resumen del día funcional.
- Cambio de sala para un niño existente.
- Responsive/mobile.

Cada uno, si llega, va en su propio spec.
