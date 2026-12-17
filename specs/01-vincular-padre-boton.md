# SPEC 01 — Agregar botón "Vincular otro padre" en perfil del niño

> **Status:** Aprobado
> **Depends on:** none
> **Date:** 2026-12-17
> **Objective:** Agregar el botón "Vincular otro padre" en la sección "Padres vinculados" del perfil `/kids/[id]` que abre el modal `VincularPadre` existente.

---

## Scope

**In:**

- Agregar el botón "Vincular otro padre" (con ícono `+`) en la card de "Padres vinculados" en `app/(app)/kids/[id]/page.tsx`.
- Importar y renderizar el componente `VincularPadre` pasándole el nombre del niño (`child.full_name`).
- El modal se abre al hacer clic en el botón y se cierra al hacer clic en la `X` o en "Enviar invitación" (comportamiento actual del componente).

**Out of scope (for future specs):**

- Lógica de backend para enviar la invitación por email.
- Guardar el padre vinculado en la base de datos.
- Mostrar la lista real de padres vinculados (actualmente dice "Sin padres vinculados").
- Validación de formulario en el modal.

---

## Data model

This feature introduces no new data structures. It reuses the existing `VincularPadre` component and the `child.full_name` already fetched in the page.

---

## Implementation plan

1. Importar el componente `VincularPadre` desde `@/components/vincular-padre` en `app/(app)/kids/[id]/page.tsx`.
2. Agregar el botón "Vincular otro padre" debajo del texto "Sin padres vinculados" dentro de la card de "Padres vinculados".
3. Renderizar el componente `<VincularPadre kidName={child.full_name} />` al final del JSX (antes del cierre del `</main>` o fuera de la card).
4. Verificar manualmente: navegar a `/kids/[id]`, hacer clic en "Vincular otro padre", confirmar que el modal se abre con el nombre del niño en el subtítulo.

---

## Acceptance criteria

- [ ] La card "Padres vinculados" en `/kids/[id]` muestra el botón "Vincular otro padre" con el ícono `+` circular.
- [ ] Al hacer clic en el botón, se abre el modal `VincularPadre` con el subtítulo "a [nombre del niño]".
- [ ] El modal se cierra al hacer clic en la `X` de la esquina superior derecha.
- [ ] `npm run lint` pasa sin errores.
- [ ] `npx tsc --noEmit` pasa sin errores.

---

## Decisions

- **Yes:** Reutilizar el componente `VincularPadre` existente en lugar de crear uno nuevo. Ya está implementado y coincide con el mockup.
- **Yes:** Solo abrir el modal, sin lógica de backend. El backend se implementará en un spec futuro.
- **Yes:** Colocar el botón debajo del texto "Sin padres vinculados" dentro de la misma card, siguiendo el layout del mockup.
- **No:** Mostrar la lista de padres vinculados con datos reales. La tabla de BD aún no existe.

---

## What is **not** in this spec

- Enviar la invitación por email.
- Guardar el padre vinculado en la base de datos.
- Mostrar la lista de padres vinculados con datos reales.
- Validación del formulario del modal.

Cada uno de esos, si llega, va en su propio spec.
