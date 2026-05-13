# SkillTrack

A personal skill tracker that helps you log practice sessions, monitor progress over time, and organize learning resources — all in one place.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/skill-tracker run dev` — run the frontend (port assigned by workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — session signing key

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite, Wouter (routing), Recharts (charts), Framer Motion (animations), shadcn/ui + Tailwind CSS
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → React Query hooks + Zod schemas)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/index.ts` — canonical DB schema (profiles, skills, sessions, resources, scratchpads)
- `lib/api-spec/openapi.yaml` — source-of-truth OpenAPI spec
- `lib/api-zod/src/` — generated Zod schemas (do not edit)
- `lib/api-client-react/src/` — generated React Query hooks (do not edit)
- `artifacts/api-server/src/routes/` — all route handlers (dashboard, skills, sessions, resources, profile)
- `artifacts/skill-tracker/src/pages/` — all frontend pages

## Architecture decisions

- Contract-first: OpenAPI spec drives both server Zod validation and client React Query hooks via Orval codegen
- Dashboard endpoints are computed server-side (streak, growth time series with gap-filling, activity feed)
- All API routes mount under `/api` — handled by the shared reverse proxy path routing
- Single profile model (no auth) — profile row is upserted on first access
- Scratchpad is per-skill, autosaved via debounced PATCH

## Product

- **Dashboard** — summary stats (skills, total time, streak, avg rating), 30-day growth chart, recent activity feed, skills overview
- **Skills** — card grid of tracked skills with time/session counts; add or delete skills; click through to detail
- **Skill Detail** — per-skill sessions log, resource shelf, and scratchpad (notes) in tabbed view
- **Sessions** — chronological log of all sessions across all skills; log new sessions
- **Profile** — edit display name, bio, and learning goal

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Do not run `pnpm dev` at the workspace root — use `restart_workflow` or the Replit workflow panel
- After editing the OpenAPI spec, always run codegen: `pnpm --filter @workspace/api-spec run codegen`
- API server must be rebuilt before changes take effect (`run dev` does build + start automatically)
- Wouter `<Link>` renders as `<a>` — never wrap children in `<a>` tags (causes nested anchor errors)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
