# Docker deployment

## Build images (from repo root)

```bash
docker build -f apps/api/Dockerfile -t boilerplate-api .
docker build -f apps/web/Dockerfile -t boilerplate-web .
```

Both Dockerfiles use `turbo prune` + pnpm multi-stage builds. Web uses Next.js
`standalone` output (enabled in `apps/web/next.config.ts`).

## Run the full stack

```bash
docker compose -f docker-compose.prod.yml up --build
```

- web :3000, api :4001, postgres (internal only)
- api waits for postgres healthcheck; web waits for api

## Apply migrations in production

```bash
docker compose -f docker-compose.prod.yml run --rm api \
  pnpm --filter @repo/database db:migrate
```

To point at Supabase instead of the bundled postgres, override the env:

```bash
DATABASE_URL="postgresql://...pooler...:6543/postgres?pgbouncer=true" \
DIRECT_URL="postgresql://...:5432/postgres" \
docker compose -f docker-compose.prod.yml run --rm api \
  pnpm --filter @repo/database db:migrate
```
