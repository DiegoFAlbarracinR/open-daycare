<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project

OpenDayCare: daycare app for staff and families, in Spanish. Currently an early scaffold: only the default `app/page.tsx` exists. The real UI is defined by `references/pantallas/*.dc.html`, not by the scaffold page.

## Commands

- `npm run dev` — dev server on port 3000.
- `npm run lint` — ESLint (flat config, `eslint` with no args).
- `npx tsc --noEmit` — typecheck; there is no `typecheck` script.
- `npm run build` — production build. No test framework is configured.

## Design source of truth

- `references/pantallas/` has 17 interactive HTML mockups (`login`, `feed`, `ninos`, `familia-feed`, `detalle-publicacion`, `crear-publicacion`, `mi-cuenta`, `resumen-dia`, etc.) plus `support.js`, a generated runtime that must not be edited.
- `references/screenshots/` holds rendered PNGs; use them to match layout.
- The mockups are not part of the Next build (they live outside `app/`). Reimplement their markup/styles as React components; do not copy `support.js` or the `{{ placeholder }}` templating.
- Mockups use Fredoka + Nunito and palette/background `#FBF4EC`; the scaffold still uses Geist. Match the mockups, not the scaffold.

## Styling

- Tailwind v4 through `@tailwindcss/postcss`; there is no `tailwind.config.*`. Theme tokens live in `app/globals.css` under `@theme inline`.
- Path alias `@/*` maps to the repo root (`tsconfig.json`).

## Spec-driven workflow

- Skills in `.agents/skills/`: `spec` (design a spec, never writes code), `spec-impl` (implement only an `Approved`/`Aprobado` spec, one plan step at a time, no auto-commit), `supabase` (Supabase products, client libraries, auth, RLS, CLI/MCP, debugging), `supabase-postgres-best-practices` (Postgres schema design, migrations, RLS, indexes, triggers, performance, security), and `context7-mcp` / `find-skills` (discover and install agent skills).
- Specs go in `specs/NN-slug.md` (`specs/` does not exist yet; the skill creates it plus `.spec-config.yml`).
- **Specs relacionados con la Base de Datos deben ir en `specs/database/NN-slug.md`** en lugar de `specs/`.
- Custom subagent `.opencode/agent/spec-verify.md` (`spec-verify`): verifies, corrects and ticks the acceptance criteria of an implemented spec using real evidence — static code, Context7 for Next.js/React/Tailwind, Playwright for screens and `npm run lint` / `npx tsc --noEmit` / `npm run build`. It rewrites only the checks/criteria wording, never changes the spec status and never commits; bash commands require user confirmation. Screen captures go in `.playwright-mcp/<slug>-verificacion.png`.
- Custom subagent `.opencode/agent/react-best-practices.md` (`react-best-practices`): auditor de mejores prácticas de React. Revisa archivos React indicados por el usuario, detecta anti-patrones y los corrige según la documentación oficial vigente (verificada con Context7). Cubre: reglas de hooks, estado y `useEffect`, Server vs Client Components, TypeScript, y rendimiento.
- Slash command `/spec-verify` in `.opencode/command/spec-verify.md`: runs the `spec-verify` agent against the spec passed as `$ARGUMENTS`.
- Slash command `/react-best-practices` in `.opencode/command/react-best-practices.md`: runs the `react-best-practices` agent against the React files passed as `$ARGUMENTS`.
- Custom subagent `.opencode/agent/db-migrator.md` (`db-migrator`): gestiona el ciclo de vida de migraciones de Supabase — verifica pendientes, crea nuevas y las aplica a través de ramas de desarrollo.
- Custom subagent `.opencode/agent/accessibility-checker.md` (`accessibility-checker`): auditor de accesibilidad WCAG 2.2 AA — revisa archivos React/HTML, detecta violaciones de los 55 criterios de nivel A+AA y propone correcciones concretas.
- `CLAUDE.md` just imports `@AGENTS.md`; keep both in sync.

## Supabase

- **Siempre usa migraciones (`supabase_apply_migration`) para cualquier cambio en la base de datos.** Nunca ejecutes DDL/DML directamente con `supabase_execute_sql` para crear, alterar o eliminar tablas, columnas, índices, triggers, políticas RLS, extensiones o datos semilla. Las migraciones son el único mecanismo aceptado para manipular el esquema y los datos de forma versionada y reproducible.
- Use the Supabase MCP for database operations: migrations, Edge Functions, logs, notebooks, issues, and project configuration.
- Load the `supabase` skill for any Supabase task (Database, Auth, Edge Functions, Realtime, Storage, RLS, CLI/MCP, debugging).
- Load the `supabase-postgres-best-practices` skill before writing or changing any Postgres schema, migrations, RLS policies, indexes, triggers, or queries — even for small changes.
- SQL runs on the project's database server. Never read server-side files or run OS commands via SQL (e.g. `COPY ... FROM '/path'`, `pg_read_file`, `lo_import`).
- Before making schema changes, inspect existing tables. When debugging, start with project issues and logs (security, performance, health).
- Use `supabase_apply_migration` for all DDL and DML operations; split large schemas or seed data into multiple migrations.
- Use `supabase_execute_sql` **únicamente para consultas de lectura** (SELECT); cualquier operación destructiva o de escritura debe ir en una migración.
- Install the Supabase agent skill for local development: `npx skills add supabase/agent-skills`. Prefer local testing before applying remote changes.

## Supabase client (paquetes del proyecto)

- `@supabase/supabase-js` — cliente principal de Supabase para consultas, auth y realtime.
- `@supabase/ssr` — utilidades para SSR/SSG en Next.js (`createServerClient`, `createBrowserClient`).
- Variables de entorno en `.env.local`: `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- Helpers de cliente en `utils/supabase/`:
  - `@/utils/supabase/server` — `createClient(cookieStore)`: para Server Components y Server Actions. Recibe el `cookieStore` de `next/headers`.
  - `@/utils/supabase/client` — `createClient()`: para componentes de cliente (`"use client"`).
  - `@/utils/supabase/middleware` — `createClient(request)`: interno; lo usa `middleware.ts` en la raíz para refrescar cookies de sesión en cada request.
- `middleware.ts` (raíz): exporta `middleware(request)` y `config` con matcher que excluye `_next/static`, `_next/image`, `favicon.ico` y assets estáticos.
- **Uso en Server Components / Server Actions**: `const supabase = createClient(await cookies())` y luego `supabase.from('tabla').select()`.
- **Uso en Client Components**: `const supabase = createClient()` dentro del componente con `"use client"`.
- Las cookies se gestionan automáticamente por `@supabase/ssr` y el middleware; no manipularlas manualmente.

## MCPs / tooling quirks

- Playwright artifacts (screenshots, logs, snapshots) must go in `.playwright-mcp/` — note the actual folder spelling; `.gitignore` lists `.playwrigth-mcp/*` (typo) so that folder is currently not ignored.
- Use the Context7 MCP for current Next.js/React/Tailwind docs instead of relying on training data.
