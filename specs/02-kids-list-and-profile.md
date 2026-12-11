# SPEC 02 — Niños: lista y perfil

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-11
> **Objetivo:** Replicar como páginas estáticas las pantallas de lista de niños y perfil de niño de los mockups, con navegación real entre ambas y sin lógica de datos.

## Por qué existe este spec

SPEC 01 fijó el chrome visual (sidebar, tokens, tipografías) con una sola ruta. Esta es la segunda pantalla y la primera con rutas dinámicas; por eso conviene confirmar el patrón de navegación antes de que lleguen las demás pantallas.

## Alcance

**Incluye:**

- `app/kids/page.tsx`: lista de niños con cabecera "GESTIÓN / Niños", botón "Agregar niño", buscador visual, separador "SALA SOLES · 8 niños" y grilla de 8 tarjetas.
- `app/kids/[id]/page.tsx`: perfil con "Volver a Niños", cabecera del niño, bloque de alergias, datos (nacimiento, sala, ingreso), "Resumen del día" y padres vinculados.
- Rutas reales en inglés `/kids` y `/kids/[id]`; las tarjetas y "Volver a Niños" navegan entre ambas.
- `lib/ninos-data.ts` con tipos y fixtures de los 8 niños; Mateo con datos completos del mockup y los otros 7 con valores neutros.
- `components/kid-card.tsx` como tarjeta reutilizable.
- `components/app-sidebar.tsx`: prop `active` con valor por defecto `"feed"`, para marcar "Niños" como activo sin romper `/`.
- SVGs inline, Tailwind v4 con los tokens de SPEC 01 y metadata por ruta.
- Verificación visual a 1440×900 contra `references/screenshots/ninos.png` y el mockup `perfil-nino.dc.html`.

**Fuera de alcance (para specs futuras):**

- Otras pantallas (`crear-publicacion`, `avisos`, `mi-cuenta`, `login`, `resumen-dia`, `vincular-padre`, etc.).
- Navegación desde los ítems del sidebar, ni enlaces funcionales distintos de tarjetas y "Volver a Niños".
- Búsqueda con filtrado, formularios, alta/edición de niños, vinculación de padres y resumen funcional.
- Autenticación, sesión, base de datos, API, persistencia y estado global.
- Responsive/mobile, dark mode, i18n y fotos reales.
- Modificar `references/`, `support.js`, `app/globals.css` o `app/layout.tsx`.
- Agregar dependencias.

## Modelo de datos

Tipos y fixtures en `lib/ninos-data.ts`.

```ts
export type KidBadge = "MANÍ" | "LACTOSA" | "VINCULAR" | null;

export type Parent = {
  id: string;
  name: string;
  relationship: string; // "Mamá" | "Papá"
  status: "ACTIVA" | "PENDIENTE";
  initial: string;
  avatarBg: string;
};

export type Kid = {
  id: string; // slug usado en /kids/[id]
  name: string;
  age: number;
  initial: string;
  avatarBg: string;
  avatarFg: string;
  badge: KidBadge;
  parentsLinked: number; // texto de la tarjeta: "2 padres vinculados"
  birthDate?: string; // "12 mar 2022"
  admission?: string; // "feb 2025"
  allergyNote?: string;
  parents?: Parent[];
};
```

Constantes exportadas:

- `kids: Kid[]`, en el orden del mockup: `mateo`, `sofia`, `benjamin`, `valentina`, `tomas`, `emma`, `lucas`, `olivia`, con nombres, edades, iniciales, colores de avatar y cantidad de padres exactos de `ninos.dc.html`.
- Badges: `MANÍ` en Mateo, `VINCULAR` en Valentina, `LACTOSA` en Tomás; `null` en los otros cinco, que muestran el chevron.
- Mateo: `birthDate: "12 mar 2022"`, `admission: "feb 2025"`, `allergyNote: "Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila."`, padres Lucía (`ACTIVA`) y Diego (`PENDIENTE`).
- Los otros 7 niños omiten `birthDate`, `admission`, `allergyNote` y `parents`; la vista usa `"—"` en los campos sin dato, oculta el bloque de alergias y muestra la cantidad de padres como texto neutro, sin nombres inventados.
- Helper `getKidById(id: string): Kid | undefined`.

Convenciones:

- Sin estado ni persistencia: los datos son de solo lectura.
- Colores puntuales de badges y avatares se declaran como hex en los datos o clases concretas; no se crean tokens nuevos.

## Plan de implementación

1. `components/app-sidebar.tsx`: aceptar `active?: "feed" | "kids"` con default `"feed"` y calcular el estilo de cada ítem desde esa prop. Verificar: `/` sigue con "Feed" activo.
2. `lib/ninos-data.ts`: tipos, `kids` y `getKidById`. Verificar: `npx tsc --noEmit`.
3. `components/kid-card.tsx`: tarjeta con avatar, nombre, "X años · Y padres vinculados", badge o chevron, borde en hover y `Link` a `/kids/${kid.id}`. Verificar: componente usado por la lista.
4. `app/kids/page.tsx`: cabecera, buscador `readOnly` con placeholder "Buscar niño…", separador y `kids.map(...)`. Verificar: `/kids` muestra 8 tarjetas y "Niños" activo en el sidebar.
5. `app/kids/[id]/page.tsx`: usar `PageProps<"/kids/[id]">`, resolver `params`, llamar a `notFound()` si no existe, y portar el perfil completo. Verificar: `/kids/mateo` y `/kids/sofia` renderizan; `/kids/no-existe` da 404.
6. QA visual: capturas en `.playwright-mcp/kids-list.png` y `.playwright-mcp/kids-profile.png`, comparación con los mockups y ejecución de `npm run lint`, `npx tsc --noEmit` y `npm run build`.

## Criterios de aceptación

- [x] `/` mantiene "Feed" activo, el saludo "Buenas, Caro", el compositor y los tres posts de SPEC 01.
- [x] `/kids` muestra el sidebar con "Niños" activo y los otros ítems inactivos.
- [x] `/kids` muestra los 8 nombres, edades y textos de padres del mockup, en el mismo orden.
- [x] Los badges MANÍ, VINCULAR y LACTOSA aparecen solo en Mateo, Valentina y Tomás; los demás muestran el chevron.
- [x] El placeholder "Buscar niño…" existe, es de solo lectura y no filtra la lista.
- [x] Al hacer clic en cualquier tarjeta se abre `/kids/<id>` con el nombre de ese niño.
- [x] `/kids/mateo` muestra "12 mar 2022", "feb 2025", el texto de alergia exacto, Lucía `ACTIVA`, Diego `PENDIENTE`, "Resumen del día" y "Vincular otro padre".
- [x] Los otros 7 perfiles abren sin 404, muestran "—" en los campos sin dato y no inventan nombres de padres.
- [x] `/kids/no-existe` devuelve 404.
- [x] "Volver a Niños" lleva a `/kids` y muestra la lista completa.
- [x] Ningún otro elemento navega ni cambia la UI: "Agregar niño", "Editar", "Vincular otro padre", "Resumen del día", "Nueva publicación" y "Cerrar sesión".
- [x] Fondo `#F6ECDF`, superficies `#FFFDF9`, bordes `#ECE0D0`, títulos Fredoka 600 y cuerpo Nunito.
- [x] A 1440×900 no hay scroll horizontal (`scrollWidth === clientWidth`); a 900×900 aparece scroll horizontal y el sidebar mide 248px.
- [x] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.

## Decisiones tomadas y descartadas

- **Sí:** rutas `/kids` y `/kids/[id]` en inglés, por pedido explícito. El copy visible permanece en español.
- **Sí:** `app/kids/[id]/page.tsx` tipada con `PageProps<"/kids/[id]">` y `notFound()` para ids inexistentes.
- **Sí:** reutilizar `AppSidebar` con prop `active` y default `"feed"`. Evita duplicar el chrome y protege `/`.
- **No:** convertir los ítems del sidebar en enlaces. SPEC 01 los define estáticos y el alcance de navegación se limita a las dos pantallas.
- **Sí:** `lib/ninos-data.ts` como nombre de módulo, elegido explícitamente, aunque las rutas sean inglesas.
- **No:** inventar nombres de padres, fechas ni notas para los 7 niños restantes. Se usan valores neutros y se oculta el bloque de alergias.
- **No:** búsqueda funcional. El input es `readOnly` para conservar el aspecto sin introducir estado.
- **Sí:** `components/kid-card.tsx`. Es la unidad repetida en la lista y se reutilizará en futuras pantallas.
- **Sí:** Tailwind con los tokens de SPEC 01 y metadata declarada en cada página. No se tocan `globals.css` ni `layout.tsx`.
- **No:** route group `app/(app)/layout.tsx`. Todavía no hay suficientes rutas para justificarlo.
- **Sí:** SVGs inline del mockup. No se agrega librería de iconos.
- **Sí:** desktop-only con `min-w-[1024px]`, coherente con SPEC 01.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| La prop `active` del sidebar rompa el feed | Default `"feed"` y verificación de `/` en el paso 1. |
| Perfiles neutros parezcan incompletos | Decisión explícita: no inventar datos; se documenta en el modelo. |
| `PageProps` requiere tipos generados | Ejecutar `npm run dev`/`build` antes de `npx tsc --noEmit`. |
| El hover con `translateY` produzca salto visual | Aplicar solo `transform` y `border-color`, sin cambiar dimensiones. |

## Lo que **no** entra en este spec

- Otras pantallas ni navegación desde el sidebar.
- Búsqueda funcional, altas, edición, vinculación de padres o resumen del día.
- Autenticación, base de datos, API y persistencia.
- Responsive/mobile, dark mode, i18n y fotos reales.

Cada uno, si llega, va en su propio spec.
