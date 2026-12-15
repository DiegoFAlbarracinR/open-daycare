# SPEC 06 — Nueva publicación: modal desde el sidebar

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-15
> **Objetivo:** Replicar como modal la pantalla `crear-publicacion.dc.html`, abierta desde "Nueva publicación" del sidebar, con selección local de destinatarios y sin publicación real.

## Por qué existe este spec

SPEC 01 dejó "Nueva publicación" como `<span>` decorativo en `components/app-sidebar.tsx:114`. Este spec lo convierte en disparador de un modal y fija que es solo interfaz: sin envío, sin persistencia y con los textos y colores del mockup.

## Alcance

**Incluye:**

- `components/crear-publicacion.tsx`: componente `"use client"` con estados `open` y `recipient`, que renderiza el disparador y el modal condicional.
- Disparador: reemplaza el `<span>` de "Nueva publicación" en `components/app-sidebar.tsx`, conservando degradado `#F4977E→#EE8164`, SVG `+`, tipografía y sombra; el sidebar sigue siendo Server Component.
- Modal: `fixed inset-0 z-50 overflow-y-auto bg-cream`, sin scrim, con contenedor `flex min-h-full items-start justify-center p-[40px_24px]`; tarjeta `max-width:580px`, fondo `#FBF4EC`, borde `#ECE0D0`, radio 24px y sombra `0 20px 50px -24px rgba(63,54,46,.35)`.
- Cabecera: "Cancelar" (`#94887B`, 700, 15px), "Nueva publicación" (Fredoka 600, 18px) y "Publicar" (`#D9583C`, 800, 15px), con borde inferior `#ECE0D0` y padding `20px 26px`.
- Etiquetas PARA, TIPO, DESCRIPCIÓN y FOTOS (12px, 800, letter-spacing .7px, `#94887B`) y padding interior `24px 26px`.
- PARA: pills Mateo, Sofía, Benjamín y "Toda la sala"; Mateo activo por defecto con círculo `M` sobre `#A9D9E8`; el clic cambia solo el resaltado local.
- TIPO: siete etiquetas decorativas con los colores del mockup (Comida, Siesta, Actividad, Logro, Ánimo, Foto, Anuncio), sin estado.
- DESCRIPCIÓN: textarea no controlado con el texto del mockup, placeholder "Contá cómo le fue hoy…", `min-height:120px`, redimensionable en vertical.
- FOTOS: miniatura gris de 96×96 con SVG de imagen y tile punteado "Agregar" de 96×96 con SVG `+`, ambos decorativos (sin `file input`).
- Cancelar y Publicar cierran el modal sin guardar ni navegar y reinician `recipient` a "Mateo".
- SVGs inline y tokens de `app/globals.css`; `metadata` de las páginas sin cambios.
- Verificación visual con captura en `.playwright-mcp/crear-publicacion.png` contra el mockup.

**Fuera de alcance (para specs futuras):**

- Publicación real, persistencia, subida de archivos, validación, API, base de datos y estado global.
- Modificar `lib/feed-data.ts`, el tipo `Post` ni agregar publicaciones al feed.
- Cierre con Esc o clic fuera, botón X, ruta propia y mensaje de confirmación.
- Selector TIPO funcional, cámara, recorte de imágenes y pills de TIPO con estado.
- Cambiar `app/globals.css`, `app/layout.tsx`, `references/`, `support.js` ni `metadata`; agregar dependencias.
- Otras pantallas, navegación del sidebar, responsive/mobile, dark mode e i18n.

## Modelo de datos

No introduce estructuras nuevas ni toca `lib/feed-data.ts`. Todo es literal del mockup. El estado es local al componente: `open: boolean` (inicia `false`) y `recipient: "Mateo" | "Sofía" | "Benjamín" | "Toda la sala"` (inicia `"Mateo"`). El texto de la descripción y los colores de TIPO son constantes dentro del componente; no se crea módulo en `lib/`.

## Plan de implementación

1. Crear `components/crear-publicacion.tsx` con `"use client"`, los dos `useState` y el esqueleto disparador + modal condicional (overlay y tarjeta). Verificar: `npx tsc --noEmit` y que el botón se vea igual.
2. Cabecera con "Cancelar", título Fredoka y "Publicar"; ambos cierran y reinician `recipient`. Verificar: clic en cada uno cierra sin cambiar de URL.
3. Bloques PARA y TIPO: labels, pills con círculos de inicial, Mateo activo por defecto y siete etiquetas de colores. Verificar: al elegir otra pill cambia el resaltado y TIPO no responde al clic.
4. DESCRIPCIÓN y FOTOS: textarea con el texto del mockup y dos tiles de 96px con SVGs inline. Verificar: textarea redimensiona en vertical y no hay `<input type="file">`.
5. `components/app-sidebar.tsx`: sustituir el `<span>` por `<CrearPublicacion />` conservando clases. Verificar: el modal abre desde `/`, `/kids` y `/kids/mateo` sin convertir el sidebar en cliente.
6. QA visual: captura en `.playwright-mcp/crear-publicacion.png`, comparación con `references/pantallas/crear-publicacion.dc.html` y ejecución de `npm run lint`, `npx tsc --noEmit` y `npm run build`.

## Criterios de aceptación

- [x] Al hacer clic en "Nueva publicación" en el sidebar se abre el modal sin cambiar de URL, desde `/`, `/kids` y `/kids/mateo`.
- [x] El overlay cubre la pantalla con `#F6ECDF`, sin scrim ni sidebar visible; la tarjeta queda arriba con `max-width:580px`, fondo `#FBF4EC`, borde `#ECE0D0`, radio 24px y sin scroll horizontal a 1440×900.
- [x] La cabecera muestra "Cancelar", "Nueva publicación" y "Publicar" con colores y tipografías del mockup.
- [x] "Cancelar" y "Publicar" cierran el modal; no hay `onSubmit`, petición, navegación ni persistencia.
- [x] Las etiquetas son exactamente PARA, TIPO, DESCRIPCIÓN y FOTOS.
- [x] PARA muestra Mateo, Sofía, Benjamín y "Toda la sala"; Mateo inicia activo y el clic cambia el resaltado.
- [x] TIPO muestra Comida, Siesta, Actividad, Logro, Ánimo, Foto y Anuncio con sus colores y no tiene estado.
- [x] El textarea contiene "Pintamos con témperas esta mañana. Mateo eligió el azul para todo y se concentró un montón.", usa el placeholder "Contá cómo le fue hoy…", mide al menos 120px y se redimensiona en vertical.
- [x] FOTOS muestra dos tiles de 96×96, el segundo con "Agregar" y borde punteado; no hay carga de archivos.
- [x] `components/app-sidebar.tsx` no declara `"use client"` y conserva el degradado y el SVG del botón.
- [x] No se modifica `lib/feed-data.ts` ni `app/globals.css`.
- [x] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.

## Decisiones tomadas y descartadas

- **Sí:** componente cliente envolvente con `useState`; el sidebar sigue siendo Server Component y conserva sus `metadata` (decidió el usuario).
- **Sí:** disparador activo en todas las rutas con sidebar, porque el botón es global (decidió el usuario).
- **Sí:** overlay `#F6ECDF` sin scrim, igual que SPEC 05, porque el mockup no muestra capa oscura (decidió el usuario).
- **Sí:** Cancelar y Publicar solo cierran, sin publicar ni navegar (decidió el usuario).
- **Sí:** selección local solo en PARA; TIPO queda decorativo como en el mockup (decidió el usuario).
- **Sí:** textarea con el texto literal y fotos decorativas, coherente con specs 04 y 05 (decidió el usuario).
- **No:** ruta `/crear-publicacion` ni estado en la URL: es un modal, no una página.
- **No:** `file input`, cámara ni previsualizaciones reales.
- **No:** tocar `feed-data.ts`, `globals.css`, `layout.tsx` ni `references/`.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Convertir el sidebar en cliente | El estado vive en `CrearPublicacion`; el sidebar sigue siendo Server Component. |
| Perder el texto precargado | Textarea no controlado con `defaultValue`; se comprueba en la captura. |
| Confundir con la pantalla de alta de SPEC 04 (sí es ruta) | Este spec no crea ruta; queda en decisiones. |
| Sin PNG de referencia | Comparación contra el HTML del mockup con captura propia. |

## Lo que **no** entra en este spec

- Publicación real, persistencia, subida de fotos, validación, API ni base de datos.
- Cambios en `lib/feed-data.ts`, tipo `Post` ni en el feed.
- Ruta propia, scrim, cierre con Esc/clic fuera ni confirmación de éxito.
- Selector TIPO funcional, responsive/mobile, dark mode e i18n.

Cada uno, si llega, va en su propio spec.
