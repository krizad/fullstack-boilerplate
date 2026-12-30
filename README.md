> [!WARNING]
> **This repository is archived.** It has been merged into [krizad/krizad-templates](https://github.com/krizad/krizad-templates) (`templates/fullstack-next-nest`). Please use the new repository for updates and issues.

# Fullstack Boilerplate

Turborepo + pnpm monorepo with Next.js 16, NestJS 11, Prisma 7 and PostgreSQL.

## Stack

| Package             | Description                                                    |
| ------------------- | -------------------------------------------------------------- |
| `apps/web`          | Next.js 16 (App Router, Turbopack) + Tailwind CSS v4 + shadcn/ui (Base UI) |
| `apps/api`          | NestJS 11 REST API (port 4001) with Swagger, ValidationPipe, global exception filter |
| `packages/database` | Prisma 7 ORM — schema, migrations, seed, shared client (ESM + CJS) |
| `packages/types`    | Shared TypeScript types used by both `web` and `api`           |

Databases:

- **Local dev:** PostgreSQL 16 via `docker-compose.yml` (host port `5439`)
- **Production/staging:** Supabase (direct connection for migrations, transaction pooler at runtime)

## Getting started

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment
cp .env.example .env

# 3. Start local PostgreSQL
pnpm db:up

# 4. Run migrations + seed
pnpm db:migrate
pnpm db:seed

# 5. Start everything (web + api) with Turborepo
pnpm dev
```

- Web: http://localhost:3000
- API: http://localhost:4001
  - Swagger docs: http://localhost:4001/docs
  - Endpoints: `GET /health`, `GET /users`, `POST /users`
- Prisma Studio: `pnpm db:studio`

### API usage

```bash
# List users with posts
curl http://localhost:4001/users

# Create a user (validated — 400 with error details on invalid input)
curl -X POST http://localhost:4001/users \
  -H "Content-Type: application/json" \
  -d '{"email": "john@example.com", "name": "John Doe"}'
```

All errors share one shape:

```json
{
  "statusCode": 400,
  "message": ["email must be an email"],
  "error": "BAD_REQUEST",
  "path": "/users",
  "timestamp": "2026-08-14T04:34:08.501Z"
}
```

### Authentication (optional, feature-flagged)

Supabase Auth integration with an on/off flag — off by default (`AUTH_ENABLED=false`),
all API routes open. Set `AUTH_ENABLED=true` (+ Supabase env vars) to require
Supabase JWTs on every route except `GET /health` (marked `@Public()`), and to
enable the `/login` page and session UI in the web app.

```bash
# In root .env:
AUTH_ENABLED="true"
SUPABASE_URL="https://<project-ref>.supabase.co"
SUPABASE_JWT_SECRET="<jwt-secret>"
NEXT_PUBLIC_AUTH_ENABLED="true"
NEXT_PUBLIC_SUPABASE_URL="https://<project-ref>.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="<anon-key>"
```

Full details (flag matrix, guard behaviour, local testing without Supabase):
[`docs/auth.md`](docs/auth.md)

## Commands

| Command            | Description                          |
| ------------------ | ------------------------------------ |
| `pnpm dev`         | Run `dev` in all workspaces          |
| `pnpm build`       | Build all workspaces                 |
| `pnpm lint`        | Lint all workspaces                  |
| `pnpm typecheck`   | Typecheck all workspaces             |
| `pnpm db:up` / `pnpm db:down` | Start/stop local PostgreSQL |
| `pnpm db:generate` | Regenerate Prisma Client             |
| `pnpm db:migrate`  | Create and apply migrations (dev)    |
| `pnpm db:push`     | Sync schema without migrations       |
| `pnpm db:seed`     | Seed the database                    |
| `pnpm db:studio`   | Open Prisma Studio                   |

## Database workflow

```bash
# After editing packages/database/prisma/schema.prisma:
pnpm db:migrate            # creates + applies a migration
pnpm --filter @repo/database build   # rebuild the shared client for consumers
```

## Docker deployment

Multi-stage Dockerfiles (turbo prune + pnpm) for both apps:

```bash
# Build images
docker build -f apps/api/Dockerfile -t boilerplate-api .
docker build -f apps/web/Dockerfile -t boilerplate-web .

# Or run the whole stack (postgres + api + web)
docker compose -f docker-compose.prod.yml up --build

# Apply migrations to the production database
docker compose -f docker-compose.prod.yml run --rm api pnpm --filter @repo/database db:migrate
```

- `apps/web` uses Next.js `standalone` output for a minimal runtime image.
- Set `DATABASE_URL` (pooler URL, `?pgbouncer=true`) and `DIRECT_URL` (for
  migrations) to point at Supabase instead of the bundled postgres.

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com)
2. Copy the connection strings from **Project Settings → Database → Connection string**
3. Fill in `.env` (see `.env.example`):
   - `DATABASE_URL`: transaction pooler (port `6543`, `?pgbouncer=true`) — used at runtime
   - `DIRECT_URL`: direct connection (port `5432`) — used by the Prisma CLI for migrations
4. Run `pnpm db:migrate` (creates the `_prisma_migrations` table remotely) and `pnpm db:seed`

## Project structure

```
apps/
  web/          # Next.js 16 + Tailwind v4 + shadcn/ui
  api/          # NestJS 11 (PrismaService, UsersModule, DTOs, filters, Swagger)
packages/
  database/     # Prisma 7 schema, migrations, seed, shared client
  types/        # Shared types between web and api
docker-compose.yml       # local PostgreSQL
docker-compose.prod.yml  # full production stack
turbo.json               # Turborepo task graph
```

## Notes

- Prisma 7 requires a `prisma.config.ts` (no `url` in the schema) and a driver adapter
  (`@prisma/adapter-pg`). The shared client is generated into
  `packages/database/src/generated/prisma` and bundled (ESM + CJS) by tsup.
- Env loading: `packages/database` loads the repo-root `.env` automatically, so a
  single `.env` file drives the API, the web app and the Prisma CLI.
- The API maps Prisma `Date` fields to ISO strings so responses match the
  `@repo/types` wire types shared with the web app.
