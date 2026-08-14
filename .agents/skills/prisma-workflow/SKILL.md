---
name: prisma-workflow
description: Prisma 7 database workflow for this repo — use when changing packages/database/prisma/schema.prisma, adding models or fields, running migrations, or seeding. Triggers: schema, model, migration, migrate, prisma, seed, database.
---

# prisma-workflow

## Steps

1. Edit `packages/database/prisma/schema.prisma`.
2. `pnpm db:migrate` — creates + applies a migration (answer the name prompt).
3. `pnpm --filter @repo/database build` — **required**: apps consume `dist`, not source.
4. Gate: `pnpm build` from repo root is green.

## Rules

- Prisma 7: no `url` in the datasource block. Connections come from `prisma.config.ts` (root `.env`: `DIRECT_URL` for CLI, `DATABASE_URL` for runtime). Never add `url` back.
- Client is generated to `src/generated/prisma` (gitignored) — never edit it.
- Seeding: edit `prisma/seed.ts` (idempotent, use `upsert`), run `pnpm db:seed`.
- Local postgres: `pnpm db:up` — host port 5439, credentials `boilerplate`/`boilerplate`.
- Supabase switch: fill `DIRECT_URL` + `DATABASE_URL` (pooler, `?pgbouncer=true`) in root `.env`; never commit `.env`.
- Detail: `docs/database-workflow.md`.
