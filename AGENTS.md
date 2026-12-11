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

- Skills in `.agents/skills/`: `spec` (design a spec, never writes code) and `spec-impl` (implement only an `Approved`/`Aprobado` spec, one plan step at a time, no auto-commit).
- Specs go in `specs/NN-slug.md` (`specs/` does not exist yet; the skill creates it plus `.spec-config.yml`).
- Custom subagent `.opencode/agent/spec-verify.md` (`spec-verify`): verifies, corrects and ticks the acceptance criteria of an implemented spec using real evidence — static code, Context7 for Next.js/React/Tailwind, local `node_modules/next/dist/docs/`, Playwright for screens and `npm run lint` / `npx tsc --noEmit` / `npm run build`. It rewrites only the checks/criteria wording, never changes the spec status and never commits; bash commands require user confirmation. Screen captures go in `.playwright-mcp/<slug>-verificacion.png`.
- Slash command `/spec-verify` in `.opencode/command/spec-verify.md`: runs the `spec-verify` agent against the spec passed as `$ARGUMENTS`.
- `CLAUDE.md` just imports `@AGENTS.md`; keep both in sync.

## MCPs / tooling quirks

- Playwright artifacts (screenshots, logs, snapshots) must go in `.playwright-mcp/` — note the actual folder spelling; `.gitignore` lists `.playwrigth-mcp/*` (typo) so that folder is currently not ignored.
- Use the Context7 MCP for current Next.js/React/Tailwind docs instead of relying on training data.
