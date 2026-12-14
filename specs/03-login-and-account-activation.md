# SPEC 03 — Acceso: login y activación de cuenta

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-14
> **Objetivo:** Replicar como páginas estáticas las pantallas de inicio de sesión y activación de cuenta de los mockups, con login simplificado sin selector de rol y sin autenticación real.

## Por qué existe este spec

Fija el recorte acordado del login (sin Personal/Familia) y los destinos de sus enlaces antes de que otras pantallas dependan de esta entrada al producto.

## Alcance

**Incluye:**

- `app/login/page.tsx`: panel izquierdo degradado con marca, titular, copete y pie "🌿 Guardería Sala Soles"; formulario derecho sin bloque "INGRESO COMO".
- `app/activar-cuenta/page.tsx`: icono degradado, título, texto, tarjeta de invitación, código, email, contraseña, banner de autorización y enlaces.
- Enlaces reales: "Iniciar sesión" → `/`, "Activá tu cuenta" → `/activar-cuenta`, "Activar mi cuenta" → `/`, "Iniciar sesión" de activación → `/login`.
- Checkbox de autorización interactivo, marcado por defecto, con estado local en componente cliente separado.
- `components/auth-sun-icon.tsx` para el SVG del sol compartido; `lib/auth-data.ts` con los valores del mockup.
- Fondo local `#FBF4EC` en ambas rutas, sin tocar `globals.css` ni `layout.tsx`.
- Tokens y tipografías de SPEC 01, SVGs inline, metadata por ruta.
- Capturas Playwright en `.playwright-mcp/login.png` y `.playwright-mcp/activar-cuenta.png`, contrastadas contra los mockups.

**Fuera de alcance (para specs futuras):**

- Selector Personal/Familia y la rama de familia (`familia-feed`).
- Autenticación, validación, envío de formularios, recuperación de contraseña y sesión real.
- Sidebar, navegación del sidebar y otras pantallas.
- Responsive/mobile, dark mode e i18n.
- Modificar `references/`, `support.js` o agregar dependencias.

## Modelo de datos

Tipos y fixtures en `lib/auth-data.ts`.

```ts
export const staffLogin = { email: "caro@opendaycare.com" };

export type Invitation = {
  code: string;      // "7K4P9"
  email: string;     // "lucia.fernandez@gmail.com"
  child: string;     // "Mateo"
  room: string;      // "Sala Soles"
  initial: string;   // "M"
};

export const invitation: Invitation = {
  code: "7K4P9",
  email: "lucia.fernandez@gmail.com",
  child: "Mateo",
  room: "Sala Soles",
  initial: "M",
};
```

Convenciones: sin persistencia ni sesión; los inputs son no controlados (`defaultValue`) y aceptan texto pero nunca envían; la contraseña de activación queda enmascarada con `type="password"`.

## Plan de implementación

1. `lib/auth-data.ts`: tipos y constantes. Verificar: `npx tsc --noEmit`.
2. `components/auth-sun-icon.tsx`: SVG del sol con prop `size` (26 en login, 30 en activación). Verificar: importado por ambas páginas.
3. `app/login/page.tsx`: grilla 1.05fr/1fr, panel degradado y formulario sin selector de rol, con `metadata` propia. Verificar: `/login` y `/` siguen renderizando.
4. `components/authorization-checkbox.tsx`: `"use client"`, `useState(true)` y `<label>` toggle. Verificar: la página sigue siendo Server Component.
5. `app/activar-cuenta/page.tsx`: centrado, tarjeta de invitación, tres inputs, checkbox cliente y enlaces, con `metadata` propia. Verificar: `/activar-cuenta` renderiza.
6. QA visual: capturas en `.playwright-mcp/`, comparación con los mockups y ejecución de `npm run lint`, `npx tsc --noEmit` y `npm run build`.

## Criterios de aceptación

- [x] `/login` muestra el panel degradado con marca, titular, copete y "🌿 Guardería Sala Soles".
- [x] `/login` no contiene "INGRESO COMO", ni los botones Personal/Familia, ni sus SVGs de usuario.
- [x] `/login` muestra el email `caro@opendaycare.com`, el campo de contraseña y "¿Olvidaste tu contraseña?" sin acción.
- [x] "Iniciar sesión" lleva a `/` y "Activá tu cuenta" lleva a `/activar-cuenta`.
- [x] `/activar-cuenta` muestra el icono degradado, "Bienvenida a OpenDayCare", el texto de invitación y la tarjeta "M · Te invitaron a seguir a · Mateo · Sala Soles".
- [x] `/activar-cuenta` muestra código `7K4P9`, email `lucia.fernandez@gmail.com` y contraseña enmascarada.
- [x] El checkbox de autorización aparece marcado, se puede desmarcar y volver a marcar.
- [x] "Activar mi cuenta" lleva a `/` y "Iniciar sesión" lleva a `/login`; no hay 404.
- [x] Ambas rutas usan fondo `#FBF4EC`; `/` y `/kids` conservan `#F6ECDF`.
- [x] Títulos en Fredoka 600 y cuerpo en Nunito, con los tokens de SPEC 01.
- [x] A 1440×900 no hay scroll horizontal y el formulario no supera 440px de ancho.
- [x] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.

## Decisiones tomadas y descartadas

- **Sí:** eliminar por completo el selector de rol (pedido explícito); el email queda fijo como en el estado `staff` del mockup.
- **Sí:** destino `/` para ambos botones de ingreso, por ser la única pantalla implementada y la que corresponde a Personal.
- **Sí:** "¿Olvidaste tu contraseña?" decorativo, con `cursor-pointer`, sin navegación.
- **Sí:** checkbox interactivo con `useState(true)`, marcado por defecto para coincidir con el mockup (decidió el usuario).
- **No:** marcar `app/activar-cuenta/page.tsx` como `"use client"`: `metadata` solo se exporta de Server Components; el estado va en `components/authorization-checkbox.tsx`.
- **Sí:** fondo `#FBF4EC` con clases arbitrarias locales; no se alteran tokens compartidos.
- **Sí:** `lib/auth-data.ts` tipado, coherente con los módulos de specs 01 y 02.
- **No:** implementar `familia-feed` ni autenticación en este spec.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| No hay PNG de referencia para estas dos pantallas | Verificación contra el HTML de los mockups con capturas propias en `.playwright-mcp/`. |
| El fondo cambia al navegar del login al feed | Decisión aceptada: `#FBF4EC` es local a estas dos rutas. |
| Los inputs sugieren un formulario funcional | Sin `onSubmit` ni validación; se documenta en el modelo de datos. |

## Lo que **no** entra en este spec

- Selector de rol y rama de familia.
- Autenticación, recuperación de contraseña, sesión, API o base de datos.
- Otras pantallas y navegación desde el sidebar.
- Responsive/mobile, dark mode e i18n.

Cada uno, si llega, va en su propio spec.
