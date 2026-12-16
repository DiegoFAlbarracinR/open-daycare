# SPEC 07 — Crear tabla `daycares`

> **Estado:** Approved
> **Depende de:** Ninguna
> **Fecha:** 2026-12-16
> **Objetivo:** Crear la primera tabla del esquema de base de datos (`daycares`) con su migración, RLS básico y columna `updated_at` como convención del proyecto.

## Alcance

**Incluye:**

- Crear `supabase/migrations/` como carpeta de migraciones.
- Migración `001_create_daycares.sql` que crea la tabla `daycares` con columnas `id` (uuid PK), `name` (text NOT NULL), `created_at` y `updated_at` (timestamptz).
- Seed data: 5 guarderías de ejemplo con UUIDs fijos.
- Habilitar RLS en la tabla (`ALTER TABLE daycares ENABLE ROW LEVEL SECURITY`).
- Política RLS básica: acceso total (SELECT, INSERT, UPDATE, DELETE) para usuarios autenticados.
- Aplicar la migración al proyecto de Supabase con `supabase_apply_migration`.

**Fuera de alcance (para specs futuras):**

- Tablas relacionadas (`users`, `rooms`, `children`, etc.).
- Policies granulares por rol (staff vs parent vs admin).
- APIs, edge functions o consultas desde el frontend.
- Validaciones adicionales de `name` (longitud, unicidad).

## Modelo de datos

Tabla `daycares` — entidad raíz del sistema.

```sql
CREATE TABLE daycares (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
```

Datos de ejemplo insertados:

```sql
INSERT INTO daycares (id, name, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Guardería Sala Soles', now(), now()),
  ('00000000-0000-0000-0000-000000000002', 'Guardería Lunas', now(), now()),
  ('00000000-0000-0000-0000-000000000003', 'Guardería Estrellitas', now(), now()),
  ('00000000-0000-0000-0000-000000000004', 'Guardería Arcoíris', now(), now()),
  ('00000000-0000-0000-0000-000000000005', 'Guardería Semillitas', now(), now());
```

Convenciones:

- `id` tipo `uuid` con `gen_random_uuid()` por defecto.
- `created_at` y `updated_at` tipo `timestamptz` con `now()` por defecto.
- `name` es `text NOT NULL` sin límite de longitud (convención Postgres del proyecto).
- Todo el DDL en inglés; las etiquetas visibles al usuario van en la capa de UI (español).

## Plan de implementación

1. Crear carpeta `supabase/migrations/` si no existe. Verificar: la carpeta existe.
2. Crear `supabase/migrations/001_create_daycares.sql` con el DDL completo: `CREATE TABLE`, `ENABLE ROW LEVEL SECURITY`, política RLS para `authenticated`, y trigger de `updated_at` (ver modelo de datos). Verificar: el archivo existe y tiene sintaxis SQL válida.
3. Aplicar la migración con `supabase_apply_migration` name `001_create_daycares` y el contenido del SQL. Verificar: la tabla `daycares` aparece en `supabase_list_tables`.
4. Verificar RLS: confirmar que la tabla tiene RLS habilitado y la política de acceso para `authenticated`. Verificar: `supabase_execute_sql` con `SELECT schemaname, tablename, policyname FROM pg_policies WHERE tablename = 'daycares'` devuelve al menos una política.

## Criterios de aceptación

- [x] La migración `001_create_daycares.sql` existe en `supabase/migrations/`.
- [x] La tabla `daycares` existe en el proyecto de Supabase con columnas `id` (uuid), `name` (text), `created_at` (timestamptz), `updated_at` (timestamptz).
- [x] RLS está habilitado en la tabla `daycares`.
- [x] Existe al menos una política RLS que permite acceso a usuarios `authenticated`.
- [x] `supabase_list_tables` muestra `daycares` en el schema `public`.
- [x] El trigger de `updated_at` actualiza la columna en cada UPDATE.

## Decisiones tomadas y descartadas

- **Sí:** incluir `updated_at` aunque el schema original no lo muestra. Es la convención declarada del schema ("created_at / updated_at tipo timestamptz") y facilita auditoría futura.
- **Sí:** RLS básico con acceso total para `authenticated`. La tabla es raíz y todos los usuarios pertenecen a un daycare; la granularidad por rol va en specs posteriores.
- **Sí:** 5 seed records con UUIDs fijos para desarrollo y testing inmediatos.
- **No:** trigger automático de `updated_at`. Se implementa con un trigger database-level para no depender de la capa de aplicación.
- **No:** validaciones de unicidad o longitud en `name`. Se añade cuando el producto lo requiera.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| RLS demasiado permisivo permite que cualquier authenticated user vea o modifique todos los daycares | Aceptado para la primera tabla; se restringirá en specs posteriores cuando existan roles y multi-tenant |

## Lo que **no** entra en este spec

- Tablas relacionadas (`users`, `rooms`, `children`, etc.).
- Policies granulares por rol.
- APIs, edge functions o consultas desde el frontend.
- Validaciones adicionales de `name`.

Cada uno, si llega, va en su propio spec.
