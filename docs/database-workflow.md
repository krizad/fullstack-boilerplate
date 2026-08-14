# Database workflow (Prisma 7)

## Change the schema

1. Edit `packages/database/prisma/schema.prisma` — add/change models, fields, indexes.
2. Apply with a migration (prompt for a name will appear):

   ```bash
   pnpm db:migrate
   ```

3. **Rebuild the shared client** — apps import `packages/database/dist`, not source:

   ```bash
   pnpm --filter @repo/database build
   ```

4. Gate: `pnpm build` from the root passes.

No `url` in the datasource block (Prisma 7). Connections come from
`prisma.config.ts` reading root `.env`: `DIRECT_URL` for CLI migrations,
`DATABASE_URL` for runtime.

## Seed data

Edit `packages/database/prisma/seed.ts` (idempotent — use `upsert`), then:

```bash
pnpm db:seed
```

## Local database

```bash
pnpm db:up      # postgres:16-alpine, host port 5439 (container 5432)
pnpm db:down
```

Credentials: `boilerplate` / `boilerplate`, db `boilerplate` (see docker-compose.yml).

## Supabase (production/staging)

1. Copy connection strings from Supabase dashboard → Project Settings → Database.
2. In root `.env`:
   - `DIRECT_URL` — direct connection (port 5432) for `prisma migrate`
   - `DATABASE_URL` — transaction pooler (port 6543, `?pgbouncer=true`) for the app
3. Run `pnpm db:migrate` then `pnpm db:seed`.
