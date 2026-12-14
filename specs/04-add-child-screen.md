# SPEC 04 — Agregar niño: formulario de alta

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-14
> **Objetivo:** Replicar como página estática la pantalla de alta de niños del mockup, accesible desde el botón "Agregar niño" de `/kids` y sin guardado real.

## Por qué existe este spec

Es la primera pantalla de formulario del producto. Fija que el alta es visual y no persiste, y revierte explícitamente la decisión de SPEC 02 que dejaba el botón "Agregar niño" decorativo.

## Alcance

**Incluye:**

- `app/kids/nuevo/page.tsx`: tarjeta centrada de 520px sobre fondo `#F6ECDF`, sin sidebar, con la cabecera "Cancelar / Agregar niño / Guardar" y los cinco campos del mockup.
- Enlaces reales: "Cancelar" y "Guardar" → `/kids`; botón "Agregar niño" de `app/kids/page.tsx` → `/kids/nuevo`.
- Etiquetas, placeholders, colores, tipografías y SVGs inline del mockup, con `metadata` propia.
- Inputs de texto simples, sin estado ni validación; "Sala" como bloque estático con "Soles" y chevron.
- Verificación visual con captura en `.playwright-mcp/agregar-nino.png` contra `references/pantallas/agregar-nino.dc.html`.

**Fuera de alcance (para specs futuras):**

- Persistencia, creación real de niños, cambios en `lib/ninos-data.ts`, validación, envío y errores.
- Selector de sala funcional, date picker y chips de alergias.
- Sidebar, edición de niños, búsqueda, vinculación de padres y otras pantallas.
- Autenticación, API, base de datos y estado global.
- Responsive/mobile, dark mode e i18n.
- Modificar `references/`, `support.js`, `app/globals.css` o `app/layout.tsx`; agregar dependencias; tocar rutas distintas de `app/kids/page.tsx` y la nueva.

## Modelo de datos

Este spec no introduce estructuras de datos nuevas ni modifica `lib/ninos-data.ts`. Todo el contenido es literal del mockup; los inputs son de texto simple sin `onSubmit` ni estado.

## Plan de implementación

1. `app/kids/nuevo/page.tsx`: esqueleto con `metadata` y contenedor centrado (`min-h-screen`, `items-start`, `p-[40px_24px]`, fondo `#F6ECDF`). Verificar: `/kids/nuevo` renderiza sin 404.
2. Cabecera de la tarjeta: fila con borde inferior, "Cancelar", título Fredoka y "Guardar" como `Link` a `/kids`. Verificar: ambos enlaces llevan a `/kids`.
3. Campos: etiqueta + input para nombre, fecha y alergias; fila de dos columnas con el bloque estático de "Sala"; textarea de notas. Verificar: textos y placeholders exactos del mockup.
4. `app/kids/page.tsx`: convertir el `<span>` de "Agregar niño" en `Link href="/kids/nuevo"` conservando sus estilos. Verificar: el clic abre la nueva pantalla y la lista sigue intacta.
5. QA visual: captura en `.playwright-mcp/agregar-nino.png`, comparación con el mockup y ejecución de `npm run lint`, `npx tsc --noEmit` y `npm run build`.

## Criterios de aceptación

- [x] `/kids/nuevo` renderiza sin 404 y muestra la tarjeta centrada, sin sidebar.
- [x] El fondo es `#F6ECDF` y la tarjeta tiene `max-width:520px`, fondo `#FBF4EC`, borde `#ECE0D0` y radio de 24px.
- [x] La cabecera muestra "Cancelar", "Agregar niño" y "Guardar" con los colores `#94887B`, `#3F362E` y `#D9583C`.
- [x] "Cancelar" y "Guardar" llevan a `/kids`.
- [x] Las etiquetas son exactamente NOMBRE COMPLETO, FECHA DE NACIMIENTO, SALA, ALERGIAS (ETIQUETAS) y NOTAS MÉDICAS.
- [x] Los placeholders son "Ej. Martina López", "dd/mm/aaaa", "Ej. Maní, Lactosa" e "Indicaciones, medicación, contactos…".
- [x] "Sala" muestra "Soles" con chevron decorativo y no es un `<select>`.
- [x] El textarea mide al menos 90px de alto y se redimensiona en vertical.
- [x] Los campos aceptan texto pero no envían ni validan: no hay `onSubmit`.
- [x] El botón "Agregar niño" de `/kids` lleva a `/kids/nuevo` y la lista conserva sus 8 niños.
- [x] No se modifica `lib/ninos-data.ts`.
- [x] Títulos en Fredoka 600, cuerpo en Nunito y tokens de SPEC 01.
- [x] A 1440×900 no hay scroll horizontal.
- [x] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.

## Decisiones tomadas y descartadas

- **Sí:** ruta `/kids/nuevo` en inglés, coherente con `/kids` y `/kids/[id]`; la ruta estática no colisiona con el segmento dinámico.
- **Sí:** conectar el botón de `/kids`; revierte de forma explícita la decisión de SPEC 02 de dejarlo decorativo.
- **Sí:** alta decorativa, coherente con los formularios visuales de specs 02 y 03.
- **Sí:** tarjeta centrada sin sidebar, porque el mockup no tiene chrome; se aparta de `/kids` deliberadamente.
- **No:** `<select>`, date picker, chips de alergias ni estado en los campos: el mockup solo define apariencia.
- **No:** módulo nuevo en `lib/`; no hay datos nuevos que modelar.
- **Sí:** `metadata` propia y SVGs inline, sin librería de iconos.
- **No:** tocar `globals.css` ni `layout.tsx`; se reutilizan tokens de SPEC 01 con clases arbitrarias.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| `/kids/nuevo` sea capturado por `/kids/[id]` | La ruta estática tiene prioridad; verificar `/kids/nuevo` y que `/kids/no-existe` siga dando 404. |
| El cambio en `/kids` rompa la lista | Convertir solo el `<span>` en `Link`, sin tocar `KidCard` ni los datos. |
| No hay PNG de referencia para esta pantalla | Verificar contra el HTML del mockup con captura propia en `.playwright-mcp/agregar-nino.png`. |

## Lo que **no** entra en este spec

- Guardado real, persistencia ni modificación de la lista de niños.
- Validación, envío, selector de sala, date picker ni etiquetas dinámicas.
- Sidebar, navegación del sidebar, edición de niños ni otras pantallas.
- Responsive/mobile, dark mode e i18n.

Cada uno, si llega, va en su propio spec.
