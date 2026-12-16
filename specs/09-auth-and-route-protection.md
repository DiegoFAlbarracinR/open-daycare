# SPEC 09 — Autenticación real con Supabase + protección de rutas

> **Estado:** Implementado
> **Depende de:** SPEC 03, SPEC 08
> **Fecha:** 2026-12-16
> **Objetivo:** Hacer funcional el login con Supabase Auth (email + password) vía Server Action, implementar logout real desde el sidebar, y proteger todas las rutas de la app redirigiendo a `/login` cuando no hay sesión activa.

## Por qué existe este spec

El SPEC 03 dejó las pantallas de login y activación como maquetas estáticas sin autenticación real. El SPEC 08 creó la tabla `users` con FK a `auth.users`. Este spec cierra el ciclo: conecta el formulario de login contra Supabase Auth, gestiona la sesión con `@supabase/ssr`, protege las rutas de la aplicación y hace funcional el logout del sidebar.

## Alcance

**Incluye:**

- Server Action `app/login/actions.ts` con `loginAction(formData)` que llama a `supabase.auth.signInWithPassword({ email, password })`.
- `app/login/page.tsx`: convertir el formulario a cliente (`"use client"`), añadir `useState` para loading/error, llamar a la Server Action, y redirigir a `/` en éxito.
- `logoutAction()` que llama a `supabase.auth.signOut()` y redirige a `/login`.
- `components/app-sidebar.tsx`: el botón "Cerrar sesión" en el footer llama a `logoutAction`.
- `proxy.ts`: lógica de protección de rutas — si el path NO es `/login` ni `/activar-cuenta` y no hay sesión, redirect a `/login`; si hay sesión y el path es `/login` o `/activar-cuenta`, redirect a `/`.
- `app/(app)/layout.tsx` (route group): mover las rutas protegidas (`/`, `/kids`, etc.) bajo un route group `(app)` cuyo layout verifique la sesión con el cliente de servidor y redirija si no hay sesión (defensa en profundidad complementaria al middleware).
- QA visual: capturas en `.playwright-mcp/` del login con error de credenciales, login exitoso redirigiendo, y logout redirigiendo.

**Fuera de alcance (para specs futuras):**

- Registro de nuevos usuarios (`signUp`).
- Recuperación de contraseña (`resetPasswordForEmail`).
- Flujo de activación de cuenta funcional.
- RLS granular por rol (ya hay RLS básico de SPEC 08).
- Pantallas nuevas o navegación adicional.
- Responsive/mobile, dark mode e i18n.

## Modelo de datos

No se introducen nuevas estructuras. Se reutiliza:

- `auth.users` (gestionado por Supabase Auth): almacena email y password hash.
- `public.users` (SPEC 08): FK a `auth.users(id)`, contiene `role`, `full_name`, `daycare_id`, etc.
- El cliente de Supabase (`@supabase/supabase-js` + `@supabase/ssr`) gestiona cookies de sesión automáticamente.

Tipo para la Server Action:

```ts
type LoginResult = { success: true } | { success: false; error: string };
```

## Plan de implementación

1. Crear `app/login/actions.ts` con `"use server"`, `loginAction(formData)` y `logoutAction()`. `loginAction` usa `createClient(await cookies())`, llama a `signInWithPassword`, y retorna `{ success, error }`. `logoutAction` llama a `signOut()` y redirige a `/login`. Verificar: archivo existe, `npx tsc --noEmit` pasa.
2. Refactorizar `app/login/page.tsx`: extraer formulario en `components/login-form.tsx` con `"use client"`, conectar inputs con `formAction={loginAction}`, mostrar errores y estado de loading, y redirigir a `/` en éxito con `useRouter()`. Verificar: `/login` renderiza, el submit muestra error con credenciales inválidas.
3. Crear `proxy.ts` en la raíz: exportar `async function proxy(request: NextRequest)` que delega a `updateSession(request)` de `@/utils/supabase/proxy`. Configurar `config.matcher` excluyendo `_next/static`, `_next/image`, `favicon.ico` y assets estáticos. Verificar: sin sesión, `/` redirige a `/login`; con sesión, `/login` redirige a `/`.
4. Refactorizar `utils/supabase/middleware.ts` → `utils/supabase/proxy.ts`: extraer función `updateSession(request: NextRequest)` siguiendo el patrón oficial de Supabase — crear cliente con `createServerClient`, manejar `getAll`/`setAll` cookies, llamar `supabase.auth.getClaims()` inmediatamente después (sin código intermedio), redirigir según auth status, y retornar `supabaseResponse` sin crear un nuevo objeto. Verificar: `proxy.ts` importa y delega a `updateSession`.
5. Refactorizar `components/app-sidebar.tsx`: el footer de usuario con "Cerrar sesión" ahora llama a `logoutAction` vía `<form action={logoutAction}>`. Verificar: clic en "Cerrar sesión" cierra sesión y redirige a `/login`.
6. Crear `app/(app)/layout.tsx`: route group `(app)` que envuelva las rutas protegidas. Este layout es Server Component que verifica sesión con `createClient(await cookies())` y redirige a `/login` si no hay usuario (defensa en profundidad). Mover `app/page.tsx` → `app/(app)/page.tsx`, `app/kids/` → `app/(app)/kids/`. Verificar: la app sigue funcionando, `/login` y `/activar-cuenta` quedan fuera del group.
7. QA visual: capturas Playwright — login con error (credenciales malas), login exitoso con redirect a `/`, logout con redirect a `/login`. Ejecutar `npm run lint`, `npx tsc --noEmit` y `npm run build`.

## Criterios de aceptación

- [x] `app/login/actions.ts` existe con `"use server"` y exporta `loginAction` y `logoutAction`.
- [x] `loginAction` llama a `supabase.auth.signInWithPassword` con email y password del form.
- [x] Con credenciales válidas, el login redirige a `/` y establece cookies de sesión. _(Playwright: login con `ana@salasoles.test` / `password123` → redirect a `/` "Feed".)_
- [x] Con credenciales inválidas, el login muestra un mensaje de error sin redirigir. _(Playwright: "Invalid login credentials" aparece, URL sigue en `/login`.)_
- [x] `logoutAction` llama a `supabase.auth.signOut()` y redirige a `/login`.
- [x] El botón "Cerrar sesión" del sidebar funciona y redirige a `/login`. _(Playwright: clic → redirect a `/login`.)_
- [x] Sin sesión, cualquier ruta protegida (`/`, `/kids`, `/kids/nuevo`, etc.) redirige a `/login`. _(Playwright: `/` → `/login`, `/kids` → `/login`, `/kids/nuevo` → `/login`.)_
- [x] Con sesión activa, `/login` y `/activar-cuenta` redirigen a `/`. _(Playwright: ambos → `/` "Feed".)_
- [x] Las rutas protegidas están bajo `app/(app)/` con layout que verifica sesión como defensa en profundidad.
- [x] `proxy.ts` refresca cookies de sesión Y aplica redirects de protección.
- [x] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.

## Decisiones tomadas y descartadas

- **Sí:** Server Action para `loginAction` y `logoutAction`. Más seguro que llamar desde el cliente, evita exponer lógica de auth en el browser, y es la convención de Next.js con App Router.
- **Sí:** `proxy.ts` (no `middleware.ts`). Next.js 16+ renombra `middleware` a `proxy` y recomienda evitar Middleware. La función `proxy(request)` intercepta requests antes de renderizar rutas.
- **Sí:** Route group `(app)` para rutas protegidas con layout que verifica sesión. Defensa en profundidad complementaria al proxy — el proxy maneja el redirect rápido, el layout es fallback seguro.
- **Sí:** redirect post-login siempre a `/`. El routing por rol (staff → feed, parent → familia) va en otro spec cuando existan las pantallas de familia.
- **No:** activación de cuenta funcional ni recuperación de contraseña. Van en specs separados cuando se necesiten.
- **No:** formulario de login como Server Component puro: el form necesita estado local (loading, error), por lo que va en un Client Component que llama a la Server Action.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| `proxy.ts` y `(app)/layout.tsx` hacen doble verificación de sesión | Aceptado intencionalmente: el proxy es optimista y rápido, el layout es defensa en profundidad para Server Components |
| El redirect desde Server Action necesita `redirect()` de `next/navigation` dentro de try/catch | Usar `redirect()` de `next/navigation` que funciona dentro de Server Actions; el form cliente maneja el éxito con `useRouter()` |
| Cookies de sesión no se refrescan correctamente en el proxy | `@supabase/ssr` ya gestiona `setAll` en `createServerClient`; el patrón está en las utils del proyecto |
| Si el usuario de `auth.users` no tiene fila en `public.users`, la app podría fallar al consultar datos | Aceptado temporalmente; se validará la existencia de la fila en `public.users` en un spec futuro |

## Lo que **no** entra en este spec

- Registro de nuevos usuarios (`signUp`).
- Recuperación de contraseña.
- Flujo de activación de cuenta funcional.
- RLS granular por rol.
- Nuevas pantallas o navegación adicional.
- Responsive/mobile, dark mode e i18n.

Cada uno, si llega, va en su propio spec.
