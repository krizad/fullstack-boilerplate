# AGENTS.md

Fullstack monorepo: Next.js 16 (`apps/web`) + NestJS 11 (`apps/api`) + Prisma 7 (`packages/database`) + shared types (`packages/types`), Turborepo + pnpm.

## Commands

| Task | Command |
| --- | --- |
| Run everything | `pnpm dev` — web :3000, api :4001 |
| Local postgres | `pnpm db:up` / `pnpm db:down` (host port **5439**) |
| Prisma | `pnpm db:migrate` · `pnpm db:seed` · `pnpm db:studio` |
| Tests | `pnpm --filter api test` |

## Hard rules (gotchas — not in README)

1. **Schema change → rebuild.** Apps consume `packages/database/dist`, never source. After any schema edit: `pnpm db:migrate` then `pnpm --filter @repo/database build`. → skill `prisma-workflow`.
2. **Prisma 7 style**: no `url` in `schema.prisma`; `prisma.config.ts` loads root `.env`; client must be created with a driver adapter (`PrismaPg`). Don't introduce a plain `new PrismaClient()`.
3. **Ports are contested on this machine**: keep api on 4001 (4000 used by another project) and postgres host 5439 (5432 used). Changing ports means updating root `.env`, `docker-compose.yml`, and the fallback in `apps/web/src/app/page.tsx` together.
4. **Wire types**: API serializes `Date` → ISO string; `@repo/types` are the wire shapes (strings). Map Prisma rows with the `toUser` pattern in `users.service.ts`. After editing `packages/types`, run `pnpm --filter @repo/types build` — consumers read its dist.
5. **NestJS emits CJS** — `@repo/database` must stay dual ESM+CJS (tsup). The `import.meta.url` shim in `packages/database/tsup.config.ts` is load-bearing; don't remove it.
6. **Next 16 typed routes**: `LayoutProps` comes from `.next/types` — run `next typegen` before `tsc` (the `typecheck` script already does). Pages fetching runtime data need `export const dynamic = "force-dynamic"` or build fails without the API.
7. **shadcn**: preset is Base UI (`base-nova`, neutral). Add components from `apps/web` with `pnpm dlx shadcn@latest add <name>` — never hand-edit `components.json` aliases. → skill `shadcn-add`.
8. **Auth flag**: API routes are protected by a global `AuthGuard` only when `AUTH_ENABLED=true`. Public routes use `@Public()`. Web auth UI + proxy session refresh gate on `NEXT_PUBLIC_AUTH_ENABLED`. → `docs/auth.md`.
9. **Decorators**: use `@Pagination()` (`src/common`) for list endpoints (returns `Paginated<T>` = `{ data, meta }`) and `@Roles()` + `RolesGuard` (`src/auth`) for role checks — all respect the auth flag. → `docs/auth.md`.
10. **Verification gate**: finish every change with `pnpm build && pnpm lint && pnpm typecheck` all green.

## Workflows

- End-to-end feature (web + api + db) → skill `sr-fullstack-dev`
- Database/schema work → skills `prisma-workflow` (repo rules) + official `prisma-cli` / `prisma-client-api` / `prisma-postgres` (detail: `docs/database-workflow.md`)
- Supabase (prod DB, auth, storage) → skills `supabase` / `supabase-postgres-best-practices`
- New NestJS endpoint/module → skill `nest-module`
- New UI component → skills `shadcn-add` (repo rules) + official `shadcn`
- React/Next patterns → skill `vercel-react-best-practices`
- Docker build/deploy → `docs/docker-deploy.md`

Local skills live in `.agents/skills/` (loaded from the repo, not globally). Reproduce the installs from `skills-lock.json` with `npx skills experimental_install`.
