# SPEC 08 — Crear tabla `users` y enums `user_role` + `user_status`

> **Estado:** Implementado
> **Depende de:** SPEC 07
> **Fecha:** 2026-12-16
> **Objetivo:** Crear los enums `user_role` y `user_status` y la tabla `users` con FK a `daycares`, su RLS básico, trigger de `updated_at`, y seed data con un usuario por cada rol vinculado al daycare de ejemplo.

## Alcance

**Incluye:**

- Crear enums `user_role` (`staff`, `parent`, `admin`) y `user_status` (`pending`, `active`).
- Crear tabla `users` con todas las columnas del schema: `id` (uuid PK, FK → `auth.users(id)` ON DELETE CASCADE), `daycare_id` (uuid FK → `daycares`), `role` (`user_role`), `status` (`user_status` default `active`), `full_name` (text), `avatar_url` (text nullable), `notify_on_post` (boolean default `true`), `daily_summary_enabled` (boolean default `true`), `created_at` / `updated_at` (timestamptz).
- Trigger de `updated_at` (mismo patrón que SPEC 07).
- Habilitar RLS con política de acceso total para `authenticated` (mismo patrón que SPEC 07).
- Seed data: 3 usuarios (staff, parent, admin) vinculados al daycare "Guardería Sala Soles" (`00000000-0000-0000-0000-000000000001`), con UUIDs fijos.
- Aplicar la migración con `supabase_apply_migration`.

**Fuera de alcance (para specs futuras):**

- Trigger `AFTER INSERT` en `auth.users` para auto-crear filas en `users`.
- Tablas `rooms`, `children`, `parent_children`, `invitations`, `posts`, etc.
- Políticas RLS granulares por rol.
- Pantallas de login, signup o activación de cuenta.
- Validaciones de unicidad o longitud en `full_name`.

## Modelo de datos

Enums:

```sql
CREATE TYPE user_role AS ENUM ('staff', 'parent', 'admin');
CREATE TYPE user_status AS ENUM ('pending', 'active');
```

Tabla `users`:

```sql
CREATE TABLE users (
  id                      uuid PRIMARY KEY,                    -- FK → auth.users(id) ON DELETE CASCADE
  daycare_id              uuid NOT NULL REFERENCES daycares(id),
  role                    user_role NOT NULL,
  status                  user_status NOT NULL DEFAULT 'active',
  full_name               text NOT NULL,
  avatar_url              text,
  notify_on_post          boolean NOT NULL DEFAULT true,
  daily_summary_enabled   boolean NOT NULL DEFAULT true,
  created_at              timestamptz NOT NULL DEFAULT now(),
  updated_at              timestamptz NOT NULL DEFAULT now()
);
```

Nota: La FK `id → auth.users(id)` se añade con `ALTER TABLE` porque `auth.users` puede no existir al momento del `CREATE TABLE` de la tabla. En la práctica, en Supabase, `auth.users` ya existe.

Seed data:

```sql
INSERT INTO users (id, daycare_id, role, status, full_name, avatar_url, notify_on_post, daily_summary_enabled, created_at, updated_at) VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'staff',  'active', 'Ana García',   null, true, true, now(), now()),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'parent', 'active', 'Carlos López', null, true, true, now(), now()),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'admin',  'active', 'María Torres', null, true, true, now(), now());
```

Convenciones:

- `id` es el mismo UUID que `auth.users(id)` — no se genera automáticamente aquí.
- `daycare_id` NOT NULL — un usuario siempre pertenece a un daycare (1 usuario → 1 daycare, 1 daycare → N usuarios).
- Todos los enums y nombres de tablas/columnas en inglés. Etiquetas de UI en español.

## Plan de implementación

1. Crear `supabase/migrations/002_create_users_and_enums.sql` con el DDL completo: creación de enums, tabla `users`, FK a `auth.users`, FK a `daycares`, trigger de `updated_at`, `ENABLE ROW LEVEL SECURITY` y política RLS para `authenticated`, y seed data. Verificar: el archivo existe y tiene sintaxis SQL válida.
2. Aplicar la migración con `supabase_apply_migration` name `002_create_users_and_enums`. Verificar: la tabla `users` aparece en `supabase_list_tables` y los enums existen.
3. Verificar que los 3 seed users existen con sus roles correctos. Verificar: `SELECT id, role, full_name FROM users WHERE daycare_id = '00000000-0000-0000-0000-000000000001'` devuelve las 3 filas esperadas.
4. Verificar RLS: confirmar que `users` tiene RLS habilitado y al menos una política para `authenticated`. Verificar: `SELECT schemaname, tablename, policyname FROM pg_policies WHERE tablename = 'users'`.

## Criterios de aceptación

- [ ] La migración `002_create_users_and_enums.sql` existe en `supabase/migrations/`.
- [ ] Los enums `user_role` y `user_status` existen con los valores correctos.
- [ ] La tabla `users` existe con todas las columnas del schema y tipos correctos.
- [ ] `users.id` tiene FK a `auth.users(id)` con `ON DELETE CASCADE`.
- [ ] `users.daycare_id` tiene FK a `daycares(id)`.
- [ ] RLS está habilitado en la tabla `users`.
- [ ] Existe al menos una política RLS que permite acceso a usuarios `authenticated`.
- [ ] El trigger de `updated_at` actualiza la columna en cada UPDATE.
- [ ] Existen 3 seed users (staff, parent, admin) vinculados al daycare "Guardería Sala Soles".
- [ ] `supabase_list_tables` muestra `users` en el schema `public`.

## Decisiones tomadas y descartadas

- **Sí:** incluir `updated_at`. Convención del proyecto (SPEC 07).
- **Sí:** crear solo los enums `user_role` y `user_status`. Los demás (`relationship_type`, `invitation_status`, `post_type`, `child_status`) pertenecen a specs de otras tablas.
- **Sí:** RLS básico con acceso total para `authenticated`. Granularidad por rol en spec futuro.
- **Sí:** 3 seed users con UUIDs fijos (staff, parent, admin) vinculados al daycare del SPEC 07.
- **No:** trigger `AFTER INSERT` en `auth.users`. Sin pantallas de signup/login operativas no se puede probar end-to-end. Se diferirá.
- **No:** columnas `email` ni `password_hash`. Supabase Auth ya los gestiona en `auth.users`.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| RLS demasiado permisivo permite que cualquier authenticated user vea o modifique todos los usuarios | Aceptado temporalmente; se restringirá por rol y daycare en specs posteriores |
| La FK a `auth.users` falla si el esquema `auth` no está disponible | En Supabase, `auth.users` siempre existe. Si falla, usar `REFERENCES auth.users(id)` sin ON DELETE CASCADE como fallback |

## Lo que **no** entra en este spec

- Trigger `AFTER INSERT` en `auth.users` para auto-crear filas en `users`.
- Tablas relacionadas (`rooms`, `children`, `parent_children`, etc.).
- Políticas RLS granulares por rol.
- Pantallas de login, signup o activación de cuenta.
- Validaciones de unicidad o longitud en `full_name`.

Cada uno, si llega, va en su propio spec.
