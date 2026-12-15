# SPEC 05 — Vincular padre: modal de invitación

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-15
> **Objetivo:** Replicar como modal el formulario de invitación de `vincular-padre.dc.html`, abierto desde "Vincular otro padre" en `/kids/[id]`, sin envío real ni persistencia.

## Por qué existe este spec

SPEC 02 dejó el texto "Vincular otro padre" como elemento decorativo en el perfil del niño. Este spec lo convierte en disparador de un modal y fija que es solo interfaz: sin correo, sin guardado y con el nombre del niño tomado de los datos existentes.

## Alcance

**Incluye:**

- `components/vincular-padre.tsx`: componente `"use client"` con props `{ kidName: string }`, estado de apertura y selección de parentesco.
- Disparador: reemplaza el `<span>` de "Vincular otro padre" en `app/kids/[id]/page.tsx`, conservando el círculo punteado con `+` y el texto coral.
- Modal: tarjeta centrada de `max-width:480px`, fondo `#FBF4EC`, borde `#ECE0D0`, radio 24px y sombra, sobre fondo `#F6ECDF`, sin sidebar y sin scrim.
- Cabecera: "Vincular padre" (Fredoka 600, 18px) + "a `{kidName}`" (13px, `#A89A8B`) + botón X que cierra.
- Banner informativo azul con icono; etiquetas NOMBRE DEL PADRE/MADRE y EMAIL con sus inputs; etiqueta PARENTESCO con tres pills.
- Pills Mamá / Papá / Tutor/a con selección local, Mamá activa por defecto; inputs no controlados; "Enviar invitación" cierra el modal.
- Bloque CÓDIGO DE INVITACIÓN con `7K4P9` y "Vence en 7 días"; botón degradado coral con SVG de avión.
- SVGs inline, tokens de SPEC 01 y `metadata` de la página sin cambios.
- Verificación visual con captura en `.playwright-mcp/vincular-padre.png` contra el mockup.

**Fuera de alcance (para specs futuras):**

- Envío de correo, generación real de códigos, persistencia, validación, API, base de datos y estado global.
- Modificar `lib/ninos-data.ts`, el tipo `Parent` ni agregar "Tutor/a" a `Parent.relationship`.
- Ruta propia para el modal, scrim, cierre con Esc o clic fuera, y mensaje de confirmación.
- Cambiar `app/globals.css`, `app/layout.tsx`, `references/` o `support.js`; agregar dependencias.
- Otras pantallas, sidebar, responsive/mobile, dark mode e i18n.

## Modelo de datos

No introduce estructuras nuevas. Reutiliza `Kid` de `lib/ninos-data.ts`; el único dato que cruza al componente es `kidName: string`, pasado desde `kid.name`. El código `7K4P9` y "Vence en 7 días" son literales del mockup y viven dentro del componente, sin módulo nuevo en `lib/`.

## Plan de implementación

1. Crear `components/vincular-padre.tsx` con `"use client"`, estados `open` y `relationship`, y el esqueleto del disparador + modal condicional. Verificar: `npx tsc --noEmit`.
2. Cabecera y banner con SVGs inline. Verificar: textos "Vincular padre", "a {kid.name}" y el copete azul.
3. Campos y pills: labels, inputs no controlados y `useState("Mamá")` con clases activa/inactiva. Verificar: al elegir Papá o Tutor/a cambia el resaltado.
4. Bloque del código y botón "Enviar invitación"; X y botón cierran el modal. Verificar: abrir y cerrar por ambos caminos.
5. `app/kids/[id]/page.tsx`: sustituir el `<span>` por `<VincularPadre kidName={kid.name} />`. Verificar: `/kids/mateo` muestra "a Mateo Fernández". Los perfiles sin array `parents` (p. ej. `/kids/benjamin`) conservan su texto actual y no muestran el disparador, según Riesgos.
6. QA visual: captura en `.playwright-mcp/vincular-padre.png`, comparación con el mockup y ejecución de `npm run lint`, `npx tsc --noEmit` y `npm run build`.

## Criterios de aceptación

- [x] Al hacer clic en "Vincular otro padre" en `/kids/mateo` se abre la tarjeta, sin cambiar de URL.
- [x] La cabecera muestra "Vincular padre" y "a Mateo Fernández".
- [x] El botón X cierra el modal y deja el perfil intacto.
- [x] No hay scrim: tarjeta centrada sobre `#F6ECDF`, `max-width:480px`, fondo `#FBF4EC`, borde `#ECE0D0`, radio 24px.
- [x] El banner azul contiene el texto exacto del mockup con su icono de información.
- [x] Las etiquetas son NOMBRE DEL PADRE/MADRE, EMAIL y PARENTESCO; placeholders "Ej. Diego Fernández" y "correo@ejemplo.com".
- [x] Las pills son Mamá, Papá y Tutor/a; Mamá inicia activa y el clic cambia el resaltado.
- [x] El bloque muestra CÓDIGO DE INVITACIÓN, `7K4P9` y "Vence en 7 días".
- [x] "Enviar invitación" cierra el modal; no hay `onSubmit`, petición ni validación.
- [x] `app/kids/[id]/page.tsx` sigue exportando `metadata` y el resto del perfil no cambia.
- [x] No se modifica `lib/ninos-data.ts` ni el tipo `Parent`.
- [x] A 1440×900 no hay scroll horizontal.
- [x] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.

## Decisiones tomadas y descartadas

- **Sí:** componente cliente envolvente con `useState`; la página sigue siendo Server Component y conserva `metadata`.
- **Sí:** `kidName` como prop desde `kid.name`, para que el modal sirva en cualquier perfil.
- **Sí:** sin scrim y cierre solo con X, porque el mockup no muestra capa oscura (decidió el usuario).
- **Sí:** pills con estado local e inputs no controlados, coherente con specs 02–04.
- **Sí:** "Enviar invitación" solo cierra, sin envío real (decidió el usuario).
- **Sí:** código y vencimiento como literales en el componente; no se crea módulo en `lib/`.
- **No:** ruta `/kids/[id]/vincular` ni estado en la URL: es un modal, no una página.
- **No:** cierre con Esc ni clic fuera; quedó fuera del alcance acordado.
- **No:** agregar "Tutor/a" a `Parent.relationship`; no se persisten padres.
- **No:** tocar `globals.css`, `layout.tsx` ni `references/`.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Perder `metadata` al meter estado en la página | El estado vive en el componente cliente; `page.tsx` sigue siendo Server Component. |
| El disparador solo aparece si `kid.parents` existe | Se conserva la condición actual; se verifica con `/kids/mateo` y `/kids/benjamin`. |
| No hay PNG de referencia | Verificación contra el HTML del mockup con captura en `.playwright-mcp/vincular-padre.png`. |
| Los inputs sugieren un formulario funcional | Sin `onSubmit` ni validación; documentado en el modelo de datos. |

## Lo que **no** entra en este spec

- Envío de correo, códigos reales, persistencia, validación, API ni base de datos.
- Cambios en `lib/ninos-data.ts` ni en el tipo `Parent`.
- Ruta propia, scrim, cierre con Esc/clic fuera ni confirmación de éxito.
- Sidebar, otras pantallas, responsive/mobile, dark mode e i18n.

Cada uno, si llega, va en su propio spec.
