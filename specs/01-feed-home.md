# SPEC 01 — Home: feed del staff

> **Estado:** Implementado
> **Depende de:** Ninguna
> **Fecha:** 2026-11-16
> **Objetivo:** Reemplazar el home de OpenDayCare por el feed del mockup, replicando su diseño de forma estática y sin datos reales.

## Por qué existe este spec

Es la primera pantalla real del producto y fija las bases visuales (tokens, tipografías y chrome con sidebar) que reutilizarán las demás pantallas. El scaffold de `create-next-app` no representa el diseño deseado.

## Alcance

**Incluye:**

- Reescribir `app/page.tsx` como feed de staff de la sala Soles.
- Sidebar de 248px: marca, botón "Nueva publicación", nav (Feed activo, Niños, Avisos, Mi cuenta) y footer de usuario con "Cerrar sesión".
- Cabecera: "GUARDERÍA · SALA SOLES", "Buenas, Caro", "12 niños · martes 17 jun".
- Compositor visual "Compartí un momento…".
- Separador "PUBLICADO HOY" y tres posts del mockup: logro, actividad con foto, anuncio.
- Datos mock tipados en `lib/feed-data.ts`.
- Componentes reutilizables `components/app-sidebar.tsx` y `components/post-card.tsx`.
- Tokens de color y tipografía en `app/globals.css`; Fredoka y Nunito vía `next/font/google`.
- Verificación visual a 1440×900 contra `references/screenshots/feed.png`.

**Fuera de alcance (para specs futuras):**

- Cualquier otra pantalla (`crear-publicacion`, `detalle-publicacion`, `ninos`, `avisos`, `mi-cuenta`, `login`, etc.) y navegación real entre ellas.
- Autenticación, sesión y logout funcional.
- Base de datos, API o persistencia de cualquier tipo.
- Likes, comentarios y "Editar" funcionales; favoritos con estado.
- Subida o renderizado de fotos reales.
- Responsive/mobile y dark mode.
- i18n: el copy queda fijo en español.
- Modificar `references/` o `support.js`.

## Modelo de datos

Tipos y fixtures en `lib/feed-data.ts`.

```ts
export type PostKind = "logro" | "actividad" | "anuncio";

export type PostAuthor = {
  name: string;
  initial?: string; // inicial para el avatar circular
  icon?: "megaphone"; // usado por el anuncio general
  avatarBg: string;
  avatarFg: string;
};

export type Post = {
  id: string;
  kind: PostKind;
  author: PostAuthor;
  time: string; // "14:20"
  publishedBy: string; // "publicado por vos"
  audience: string; // "Para: familia de Mateo" | "Para: toda la sala"
  body: string;
  photoLabel?: string; // "Foto · pintando con témperas"
  likes: number;
  comments: number;
  editable: boolean;
};
```

Constantes exportadas:

- `currentUser`: `{ name: "Caro Giménez", initial: "C", role: "Maestra · Soles", avatarBg: "#F2937A" }`.
- `room`: `{ name: "Sala Soles", childCount: 12, dateLabel: "martes 17 jun" }`.
- `posts: Post[]`: los tres posts del mockup con su copy exacto y contadores `3/1`, `5/2`, `8/0`.

Convenciones:

- Colores por post y por tipo de badge se declaran como valores hex en los datos o como clases puntuales; no se crean tokens para cada caso.
- No hay estado ni persistencia: los datos son de solo lectura.

## Plan de implementación

1. `app/globals.css`: definir tokens en `@theme inline` (`--color-cream:#F6ECDF`, `--color-surface:#FFFDF9`, `--color-line:#ECE0D0`, `--color-line-soft:#F0E6D8`, `--color-ink:#3F362E`, `--color-ink-body:#4A4038`, `--color-muted:#94887B`, `--color-muted-soft:#A89A8B`, `--color-coral:#E0654A`, `--color-coral-strong:#D9583C`, `--color-coral-soft:#FBE3D8`, `--color-coral-deep:#C5503A`, `--color-peach:#F2937A`, `--font-sans:var(--font-nunito)`, `--font-display:var(--font-fredoka)`), estilos base de `body` y scrollbar webkit. Eliminar el bloque dark-mode y las variables Geist. Verificar: `npm run dev` muestra fondo crema y texto marrón.
2. `app/layout.tsx`: cargar `Fredoka` (peso 600) y `Nunito` (400, 600, 700, 800) con `next/font/google`, exponer `--font-fredoka` y `--font-nunito`, fijar `lang="es"` y metadata `OpenDayCare — Feed`. Verificar: las tipografías se aplican sin pedidos a `<link>`.
3. `lib/feed-data.ts`: tipos, `currentUser`, `room` y `posts` con el copy del mockup. Verificar: `npx tsc --noEmit`.
4. `components/app-sidebar.tsx`: portar marca, botón "Nueva publicación", nav con Feed activo, footer de usuario y SVGs inline del mockup. Montarlo en `app/page.tsx` junto al header (eyebrow, saludo, subtítulo) y el compositor. Verificar en `/`: sidebar y header visibles.
5. `components/post-card.tsx`: portar las tres variantes (`logro`, `actividad`, `anuncio`), avatar por inicial o ícono, badge, audiencia, cuerpo, placeholder de foto punteado, contadores y "Editar". Renderizar `posts.map(...)` bajo el separador "PUBLICADO HOY". Verificar: feed completo en `/`.
6. QA visual: captura Playwright a 1440×900 en `.playwright-mcp/feed-home.png`, comparar con `references/screenshots/feed.png` y ajustar espaciados; ejecutar `npm run lint`, `npx tsc --noEmit` y `npm run build`.

## Criterios de aceptación

- [x] `/` muestra sidebar, saludo "Buenas, Caro", compositor y los tres posts del mockup.
- [x] El copy visible coincide palabra por palabra con `feed.dc.html` (audiencias, textos y contadores 3/1, 5/2, 8/0).
- [x] Fondo `#F6ECDF`, superficies `#FFFDF9` y bordes `#ECE0D0`; títulos en Fredoka 600 y cuerpo en Nunito.
- [x] "Feed" aparece activo (`#FBE3D8` / `#D9583C`) y los demás ítems del nav, inactivos.
- [x] Ningún enlace interno navega ni produce 404; clics en likes, comentarios, "Editar", "Nueva publicación" y "Cerrar sesión" no cambian la UI.
- [x] El post de actividad muestra el placeholder punteado con "Foto · pintando con témperas".
- [x] A 1440×900 el sidebar mide 248px, el contenido no supera 760px y no hay scroll horizontal.
- [x] Bajo 1024px aparece scroll horizontal conservando el sidebar de 248px.
- [x] No se agregan dependencias a `package.json` ni se requieren imágenes locales.
- [x] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.
- [x] Captura guardada en `.playwright-mcp/feed-home.png`.

## Decisiones tomadas y descartadas

- **Sí:** replicar `feed.dc.html` como fuente de verdad, incluido el fondo `#F6ECDF`. Difiera de `#FBF4EC` citado en `AGENTS.md`, pero la plantilla es el objetivo explícito.
- **No:** datos inline en el JSX. Un módulo tipado facilita sustituirlo por API o DB después.
- **Sí:** componentes reutilizables `AppSidebar` y `PostCard`. Hay 16 pantallas previstas que comparten chrome.
- **No:** route group `app/(app)/layout.tsx` todavía. Solo existe una ruta; el layout se introduce cuando haya una segunda pantalla.
- **Sí:** Tailwind v4 con tokens en `@theme inline`. Menos repetición que estilos inline y mismas medidas.
- **No:** estilos inline copiados del mockup. Máxima fidelidad pero difícil de mantener.
- **Sí:** `next/font/google` para Fredoka y Nunito; se elimina Geist.
- **Sí:** SVGs inline copiados del mockup. Evita una dependencia de iconos.
- **No:** librería de iconos (lucide, etc.). No aporta al requisito de fidelidad.
- **Sí:** desktop-only con `min-w-[1024px]`. El mockup no define mobile.
- **Sí:** datos y fecha fijos ("12 niños · martes 17 jun"). El objetivo es paridad visual, no datos dinámicos.
- **No:** estado local para likes o favoritos. Queda para un spec de interacciones.

## Riesgos

| Riesgo                                                       | Mitigación                                                          |
| ------------------------------------------------------------ | ------------------------------------------------------------------- |
| Pesos de fuente faltantes generan negritas sintéticas        | Cargar exactamente Fredoka 600 y Nunito 400/600/700/800              |
| Fecha y cantidad de niños fijas quedan obsoletas             | Aceptado: paridad estática; se resolverá al integrar datos reales     |
| El scroll horizontal en pantallas <1024px puede molestar     | Aceptado por alcance desktop; mobile va en otro spec                 |
| Colores puntuales dispersos en componentes                   | Tokens solo para colores repetidos; el resto documentado en los datos |

## Lo que **no** entra en este spec

- Otras pantallas y navegación real entre ellas.
- Autenticación, sesión y logout.
- Base de datos, API y persistencia.
- Likes, comentarios y edición funcionales.
- Fotos reales, responsive/mobile, dark mode e i18n.

Cada uno, si llega, va en su propio spec.
