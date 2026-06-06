# supermarket-system

## Quick start

```bash
npm install
docker-compose up -d          # starts PostgreSQL + Redis
npm run db:migrate -w packages/server
npm run db:seed   -w packages/server
npm run dev                   # runs both server + client concurrently
```

## Commands (root)

| Command | What it does |
|---|---|
| `npm run dev` | Concurrent: server (:4000) + client (:5173) |
| `npm run dev:server` | Server only |
| `npm run dev:client` | Client only (proxies `/api` → :4000) |
| `npm run build` | Builds all 3 packages |
| `npm run db:migrate -w packages/server` | Prisma migrate dev |
| `npm run db:seed -w packages/server` | Seeds test data |
| `npm run db:studio -w packages/server` | Prisma Studio GUI |
| `npm run lint` | `tsc --noEmit` in server + client (no ESLint/Prettier) |

## Architecture

**npm workspaces monorepo** — 3 packages:

- `packages/shared` — types, Zod schemas, enums, RBAC constants. Direct source import (`"main": "./src/index.ts"`), no compile step needed.
- `packages/server` — Express + Prisma + Socket.io. **CommonJS** (`module: "CommonJS"` in tsconfig). Entry: `src/index.ts` → `src/app.ts`.
- `packages/client` — React 18 + Vite + Tailwind CSS + Zustand + TanStack Query. **ESM** (`"type": "module"`). Entry: `src/main.tsx` → `src/App.tsx`.

## Server conventions

- Each module = `{name}.routes.ts`, `{name}.controller.ts`, `{name}.service.ts`
- Routes use static controller classes with `try { } catch { next(err) }` pattern
- Async errors caught globally by `express-async-errors` + `middleware/errorHandler.ts`
- Env loaded from `../../.env` (root `.env`, **not** `packages/server/.env`)
- Prisma singleton at `src/utils/prisma.ts`
- Auth: JWT access token + refresh token; middleware in `middleware/auth.ts`

## Client conventions

- `@/` alias → `./src` (configured in vite.config.ts)
- Routing: React Router v6 with lazy-loaded pages, `AuthGuard` + `RoleGuard` wrappers
- Two layouts: `DashboardLayout` (sidebar) and `POSLayout` (fullscreen)
- Zustand stores persist auth tokens to localStorage (`supermarket-auth` key)
- API client at `lib/axios.ts` — auto-attaches Bearer token, auto-refreshes on 401
- Tailwind custom colors: `primary-*` (green) and `surface-*` (slate)

## Database

- **PostgreSQL** via Prisma ORM
- Provider already set to `postgresql` (was migrated from SQLite)
- 15 models — see `prisma/schema.prisma`
- Seed: 5 users (password: `123456`), products, shifts, tasks
- Migration files at `prisma/migrations/`
- Redis required (cache), configure via `REDIS_URL`

## Quirks & gotchas

- `db push` works fine; `prisma migrate dev` may refuse in non-interactive env — use `prisma db push --force-reset` or manual migration files instead
- No test framework is configured
- Server tsconfig overrides root with `module: "CommonJS"` (only package that does this)
- The app is Arabic-first: RTL layout, Arabic UI labels in `client/src/i18n/locales/ar/`
- PWA with offline IndexedDB support via Dexie.js
