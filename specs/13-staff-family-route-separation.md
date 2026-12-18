# SPEC 13 — Separar panel de staff y panel de familia con rutas independientes

> **Status:** Implementado
> **Depends on:** SPEC 09 (auth y protección de rutas), SPEC 10 (gestión de salas), SPEC 12 (crear publicaciones con fotos)
> **Date:** 2026-12-18
> **Objective:** Reorganizar la aplicación en dos grupos de rutas separados — `(staff)` y `(family)` — con `proxy.ts` para refresh de sesión y auth guard básico, layouts con verificación de rol, y redirección automática al login según el rol del usuario.

## Por qué existe este spec

Next.js 15 deprecó `middleware.ts` a favor de `proxy.ts` como convención oficial. Además, actualmente toda la app vive en un solo grupo de ruta `(app)` sin separación por rol, lo que obliga a cada página a verificar el rol y mezclar lógica de staff y familia. Separar en dos grupos de ruta elimina esa complejidad y permite que cada panel tenga su propio sidebar, layout y queries.

## Scope

**In:**

- Crear `proxy.ts` con refresh de cookies Supabase (`updateSession`) y auth guard básico (rutas protegidas vs públicas)
- Eliminar el grupo de ruta `app/(app)/` y migrar todas sus rutas a `app/(staff)/`
- Crear `app/(staff)/layout.tsx` con verificación de rol `staff`/`admin`; redirige a `/login` si el rol es `parent`
- Crear `app/(family)/layout.tsx` con verificación de rol `parent`; redirige a `/login` si el rol es `staff`/`admin`
- Crear `app/(family)/page.tsx` — feed familiar básico con filtro por hijo (chips de niños)
- Crear `app/(family)/publicacion/[id]/page.tsx` — detalle de publicación con comentarios
- Crear `app/(family)/resumen-dia/page.tsx` — resumen del día con stats
- Crear `app/(family)/mi-cuenta/page.tsx` — ajustes y perfil de familia
- Crear `components/staff-sidebar.tsx` — sidebar con: Feed, Niños, Avisos, Mi cuenta + botón "Nueva publicación"
- Crear `components/family-sidebar.tsx` — sidebar con: Feed, Resumen del día, Mi cuenta
- Actualizar `app/login/actions.ts` — después de login exitoso, leer `users.role` y redirigir a `/staff` o `/family`
- Eliminar `components/app-sidebar.tsx` (reemplazado por los dos sidebars separados)
- Actualizar imports y paths en todas las páginas afectadas
- Crear `lib/family-feed.ts` — query de posts filtrados por hijos del parent

**Out of scope (para specs futuras):**

- Pantalla de avisos para staff (`/staff/avisos`) — stub pendiente
- Pantalla de mi cuenta para staff (`/staff/mi-cuenta`) — stub pendiente
- Sistema de comentarios funcional (persistencia de comments)
- Reacciones/likes funcionales (persistencia)
- Toggle de notificaciones funcional en familia
- Toggle de visibilidad de fotos por hijo
- Diseño responsive / mobile

## Data model

Este spec no introduce nuevas tablas. Reutiliza el modelo existente de los specs 07-12.

Nueva query que necesita `lib/family-feed.ts`:

```typescript
// Posts para un parent: filtrar por hijos vinculados al parent
// parent_children → children → post_children → posts
const { data: parentChildren } = await supabase
  .from("parent_children")
  .select("child_id")
  .eq("parent_id", userId);

const childIds = parentChildren?.map((pc) => pc.child_id) || [];

// Posts que tengan alguno de esos hijos en post_children
const { data: posts } = await supabase
  .from("posts")
  .select("*, post_children(child_id), post_photos(*)")
  .in("post_children.child_id", childIds)
  .order("published_at", { ascending: false });
```

Estructura de datos para el filtro por hijo en el feed familiar:

```typescript
type ChildFilter = {
  childId: string;
  fullName: string;
  initial: string;
  avatarBg: string;
  avatarFg: string;
};
```

Resumen del día — datos calculados desde los posts del día para un hijo:

```typescript
type DaySummary = {
  childName: string;
  date: string;
  meals: number;     // count type = 'meal'
  naps: string;      // duración estimada de posts type = 'nap'
  moments: number;   // count de posts sin incluir meal/nap
  mood: string;      // texto fijo del mockup: "Contento y participativo"
  highlights: { time: string; label: string; color: string; summary: string }[];
};
```

## Implementation plan

1. **Crear `proxy.ts`** en la raíz del proyecto con:
   - Función `updateSession(request: NextRequest)` que crea un Supabase client con `createServerClient` (@supabase/ssr) usando el patrón oficial de cookies (`getAll`/`setAll`)
   - Verificación de `supabase.auth.getClaims()` — si no hay usuario y la ruta no es pública (`/login`, `/activar-cuenta`, `/auth/*`), redirigir a `/login`
   - Si hay usuario y la ruta es `/login`, redirigir a `/staff` (la redirección final por rol se resuelve en el layout)
   - `config.matcher` que excluye `_next/static`, `_next/image`, `*.png`, `favicon.ico`, `api/*`
   - Verificar: `npm run dev` arranca sin errores, acceder a `/staff` sin sesión redirige a `/login`

2. **Eliminar `app/(app)/`** completo y sus rutas

3. **Crear `app/(staff)/layout.tsx`** con:
   - Leer sesión con `createClient(await cookies())`
   - Si no hay usuario → `redirect("/login")`
   - Leer `users.role` para el usuario actual
   - Si `role === "parent"` → `redirect("/family")` (protección inversa)
   - Renderizar `children` dentro de un `<div className="flex min-h-screen min-w-[1024px] bg-cream">`

4. **Crear `components/staff-sidebar.tsx`** basado en `app-sidebar.tsx` actual:
   - Mismo diseño visual del mockup `feed.dc.html`
   - Nav items: Feed (link a `/staff`), Niños (`/staff/kids`), Avisos (`/staff/avisos`), Mi cuenta (`/staff/mi-cuenta`)
   - Botón "Nueva publicación" (link a `/staff/nueva-publicacion` o modal)
   - Mostrar nombre, rol y sala del usuario logueado
   - Botón de logout con `logoutAction`
   - Prop `active` para resaltar el item activo

5. **Mover rutas de staff** de `(app)` a `(staff)`:
   - `page.tsx` → feed (actual, ajusta sidebar import)
   - `kids/page.tsx` → lista de niños
   - `kids/[id]/page.tsx` → perfil del niño
   - `kids/[id]/editar/page.tsx` → editar niño
   - `kids/nuevo/page.tsx` → agregar niño
   - Crear `nueva-publicacion/page.tsx` stub (redirige o muestra modal)
   - Verificar: `npm run build` compila sin errores

6. **Crear `app/(family)/layout.tsx`** con:
   - Leer sesión con `createClient(await cookies())`
   - Si no hay usuario → `redirect("/login")`
   - Leer `users.role` — si NO es `parent` → `redirect("/staff")`
   - Renderizar `children` dentro de un `<div className="flex min-h-screen min-w-[1024px] bg-cream">`

7. **Crear `components/family-sidebar.tsx`**:
   - Mismo diseño visual del mockup `familia-feed.dc.html`
   - Nav items: Feed (`/family`), Resumen del día (`/family/resumen-dia`), Mi cuenta (`/family/mi-cuenta`)
   - Sin botón "Nueva publicación"
   - Mostrar nombre del padre y "Mamá/Papá de {hijos}"
   - Botón de logout
   - Prop `active` para resaltar item activo

8. **Crear `lib/family-feed.ts`**:
   - Función `getFamilyPosts(supabase, userId)` que:
     - Obtiene los hijos del parent vía `parent_children`
     - Obtiene posts que tengan esos hijos en `post_children`
     - Incluye posts de tipo `announcement` (sin hijos específicos)
     - Retorna posts transformados al formato `Post` existente
   - Función `getChildFilters(supabase, userId)` que retorna los hijos del parent con colores

9. **Crear `app/(family)/page.tsx`** — Feed familiar:
   - Header: "Hola, {nombre}" + "Así va el día de hoy"
   - Chips de filtro por hijo: botones con avatar + nombre + "Todos"
   - Posts del feed con `FamilyPostCard` (sin botón Editar, link a `/family/publicacion/[id]`)
   - Separadores por fecha ("HOY · MARTES 17 JUN")
   - Verificar: loguearse como `carlos@salasoles.test` (parent) → redirige a `/family` → ve posts de sus hijos

10. **Crear `components/family-post-card.tsx`**:
    - Basado en `PostCard` pero sin prop `editable`
    - El card completo es un link a `/family/publicacion/[id]`
    - Mismos badges de tipo, avatar, body, foto placeholder

11. **Crear `app/(family)/publicacion/[id]/page.tsx`** — Detalle de publicación:
    - Link "Volver al feed" arriba
    - Post completo con foto grande (280px height en mockup)
    - Badge de tipo, autor, hora, sala
    - Contador de likes ("A X personas les gusta")
    - Botones: "Me encanta" (corazón), "Comentar"
    - Sección de comentarios existentes
    - Input sticky de comentario con botón enviar
    - Datos de comentarios: mock por ahora (tabla `comments` no existe aún)

12. **Crear `app/(family)/resumen-dia/page.tsx`** — Resumen del día:
    - Chips de filtro por hijo (igual que feed)
    - Header con gradiente: "El día de {hijo}" + fecha
    - 3 cards de stats: comidas (count), siesta (duración), momentos (count)
    - Card de ánimo: "Contento y participativo"
    - Sección "Lo más lindo de hoy" con highlights
    - Por ahora: datos mock o calculados desde posts del día

13. **Crear `app/(family)/mi-cuenta/page.tsx`** — Cuenta de familia:
    - Avatar grande + nombre + email + "Mamá/Papá de {hijos}" + botón Editar
    - Sección "Mis hijos": lista con avatar, nombre, edad, sala, toggle de Fotos
    - Sección "Notificaciones": toggle avisos + toggle resumen diario (19:00)
    - Links: Cambiar contraseña, Ayuda y soporte
    - Botón "Cerrar sesión" al final
    - Toggles: mock por ahora (no persisten aún)

14. **Actualizar `app/login/actions.ts`**:
    - Después de `signInWithPassword` exitoso, leer `users.role`
    - Si `role === "parent"` → `redirect("/family")`
    - Si `role === "staff"` o `role === "admin"` → `redirect("/staff")`
    - Si no hay perfil en `users` → `redirect("/login")` con error

15. **Eliminar `components/app-sidebar.tsx`** y ajustar todos los imports:
    - `app/(staff)/page.tsx` → importa `StaffSidebar`
    - Páginas de kids → importa `StaffSidebar`
    - `components/crear-publicacion.tsx` → verificar imports

16. **Verificar end-to-end**:
    - `ana@salasoles.test` (staff) → login → `/staff` → ve feed con sidebar de staff
    - `carlos@salasoles.test` (parent) → login → `/family` → ve feed familiar con sidebar de familia
    - Acceder a `/staff` como parent → redirige a `/family`
    - Acceder a `/family` como staff → redirige a `/staff`
    - Acceder a cualquier ruta protegida sin sesión → redirige a `/login`
    - `npm run lint` sin errores
    - `npx tsc --noEmit` sin errores
    - `npm run build` exitoso

## Acceptance criteria

- [x] `proxy.ts` existe en la raíz del proyecto con `updateSession` y `config.matcher` ✅ — `proxy.ts` en raíz importa `updateSession` de `@/utils/supabase/proxy` y exporta `config.matcher`
- [x] `proxy.ts` redirige a `/login` cuando no hay sesión en rutas `/staff/*` o `/family/*` ✅ — `utils/supabase/proxy.ts` línea 47-51: `if (!user && !isPublicPath)` → redirect `/login`
- [x] `proxy.ts` redirige a `/staff` cuando hay sesión y se intenta acceder a `/login` ✅ — `utils/supabase/proxy.ts` línea 54-59: `if (user && isPublicPath)` → redirect `/staff`
- [x] `app/(app)/` ya no existe ✅ — `glob app/(app)/**` → No files found
- [x] `app/(staff)/layout.tsx` redirige a `/login` si no hay usuario y a `/family` si el rol es `parent` ✅ — `!user` → `/login`, `role === "parent"` → `/family`
- [x] `app/(family)/layout.tsx` redirige a `/login` si no hay usuario y a `/staff` si el rol es `staff` o `admin` ✅ — `!user` → `/login`, `role !== "parent"` → `/staff`
- [x] `components/staff-sidebar.tsx` existe con nav: Feed, Niños, Avisos, Mi cuenta + botón Nueva publicación ✅ — Nav: Feed, Niños, Avisos, Mi cuenta. Botón `CrearPublicacion` condicional para staff/admin
- [x] `components/family-sidebar.tsx` existe con nav: Feed, Resumen del día, Mi cuenta (sin botón Nueva publicación) ✅ — Nav: Feed, Resumen del día, Mi cuenta. Sin botón de crear publicación
- [x] `components/app-sidebar.tsx` fue eliminado ✅ — `glob` → No files found
- [x] Todas las rutas de staff existen en `(staff)/`: feed, kids, kids/[id], kids/[id]/editar, kids/nuevo ✅ — Todas existen en `app/staff/`
- [x] `/staff` muestra el feed de la guardería con sidebar de staff ✅ — `app/staff/page.tsx` importa `StaffSidebar`, muestra posts
- [x] `/family` muestra el feed familiar con filtro por hijo (chips de niños) ✅ — `app/family/page.tsx` importa `FamilySidebar`, `getChildFilters`, chips renderizados
- [x] `/family/publicacion/[id]` muestra detalle de publicación con comentarios (mock) ✅ — `app/family/publicacion/[id]/page.tsx`: `MOCK_COMMENTS`, input sticky, likes, volver al feed
- [x] `/family/resumen-dia` muestra stats del día (comidas, siesta, momentos) ✅ — `app/family/resumen-dia/page.tsx`: 3 cards (comidas, siesta, momentos), ánimo, highlights
- [x] `/family/mi-cuenta` muestra perfil, hijos, notificaciones y cerrar sesión ✅ — `app/family/mi-cuenta/page.tsx`: perfil, "Mis hijos", "Notificaciones", "Cerrar sesión"
- [x] Login como `ana@salasoles.test` redirige a `/staff` ✅ — `app/login/actions.ts`: `role !== "parent"` → `/staff`
- [x] Login como `carlos@salasoles.test` redirige a `/family` ✅ — `app/login/actions.ts`: `role === "parent"` → `/family`
- [x] Los posts del feed familiar solo muestran publicaciones de los hijos del parent ✅ — `lib/family-feed.ts` `getFamilyPosts()`: filtra por `parent_children` → `childIds`, incluye announcements
- [x] `npm run lint` pasa sin errores ✅ — 0 errores, 8 warnings preexistentes (unused vars, no-img-element)
- [x] `npx tsc --noEmit` pasa sin errores ✅ — Sin errores de TypeScript
- [x] `npm run build` compila exitosamente ✅ — Build exitoso, 12 rutas generadas, proxy activo

## Decisions

- **Sí:** usar `proxy.ts` en lugar de `middleware.ts`. Next.js 15 deprecó middleware y recomienda `proxy.ts` como convención oficial para auth y redirects.
- **Sí:** verificar el rol en el layout de cada grupo de ruta, no en el proxy. El proxy no debe hacer queries a la base de datos (debe ser rápido y sin dependencias de DB); el rol se verifica en Server Components que tienen acceso al cliente Supabase completo.
- **Sí:** dos sidebars separados en lugar de uno condicional. Cada sidebar tiene nav items diferentes, botones diferentes y datos diferentes (sala vs hijos). Mantenerlos separados evita lógica condicional compleja y hace cada componente más simple.
- **Sí:** los comentarios y reacciones son mock por ahora. Las tablas `comments` y `reactions` no existen en el schema; su creación va en un spec futuro.
- **Sí:** los toggles de notificaciones y visibilidad de fotos son mock por ahora. La persistencia va en un spec futuro.
- **Sí:** el resumen del día calcula datos desde los posts existentes (conteos por tipo). No requiere tabla nueva.
- **No:** mantener `app/(app)/` como grupo compartido. Ya no tiene sentido con dos paneles diferenciados.
- **No:** crear rutas tipo `/staff/avisos` y `/staff/mi-cuenta` funcionales en este spec. Existen como link en el sidebar pero sin página implementada.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| `proxy.ts` y los layouts verifican auth por duplicado | El proxy solo verifica `getClaims()` (usuario existe o no); los layouts verifican el rol específico. Son responsabilidades separadas y complementarias. |
| Un parent sin hijos vinculados ve un feed vacío | Mostrar un mensaje amigable: "Aún no hay publicaciones para tus hijos" en lugar de pantalla en blanco. |
| Rutas antiguas con links a `/` (antes feed staff) apuntan a lugar equivocado | Actualizar todos los links internos que apunten a `/` para que apunten a `/staff` o `/family` según corresponda. |
| `proxy.ts` puede causar redirects en bucle si las cookies no se refrescan bien | Seguir el patrón oficial de Supabase SSR con `setAll` cookies tanto en request como en response. |

## Qué **no** entra en este spec

- Pantalla funcional de avisos para staff (`/staff/avisos`)
- Pantalla funcional de mi cuenta para staff (`/staff/mi-cuenta`)
- Tabla `comments` con persistencia real de comentarios
- Tabla `reactions` con persistencia real de likes
- Persistencia de toggles de notificaciones y visibilidad de fotos
- Diseño responsive / mobile
- Rediseño visual de componentes existentes

Cada uno de estos, si llega, va en su propio spec.
