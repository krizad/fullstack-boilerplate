---
name: sr-fullstack-dev
description: Senior fullstack development workflow for this repo — use when building an end-to-end feature that spans web + api (+ database), or when asked to act as a senior fullstack dev. Triggers: fullstack, feature, end-to-end, build a feature, implement across web and api.
---

# sr-fullstack-dev

End-to-end feature delivery in this monorepo (Next.js 16 + NestJS 11 + Prisma 7). Work one layer at a time, in dependency order. Delegate details to the layer skills.

## Steps

1. **Scope the feature**: which layers change? Types only? Types + API? Types + API + database? API + UI without schema change? Say it back before editing.
2. **Types first** — edit `packages/types/src/index.ts` (wire shapes only, ISO strings not `Date`), then `pnpm --filter @repo/types build`. → skill `nest-module` for API types rules.
3. **Database** (only if schema changes) — follow skill `prisma-workflow`: schema → `pnpm db:migrate` → rebuild `@repo/database`. Never touch `src/generated`.
4. **API** — follow skill `nest-module`: module/controller/service, class-validator DTOs, `@repo/types` responses, Swagger decorators, register in `app.module.ts`.
5. **Web** — server component fetches `${process.env.API_URL ?? "http://localhost:4001"}` with `export const dynamic = "force-dynamic"`; render with existing shadcn components (skill `shadcn-add` for new ones).
6. **Verify** — `pnpm build && pnpm lint && pnpm typecheck` all green, then `pnpm dev` and exercise the flow (curl for API, page render for web). Fix everything before finishing.

## Rules

- Dates travel as ISO strings end-to-end (`toUser` pattern in `users.service.ts`).
- Errors: throw Nest `HttpException`s — `AllExceptionsFilter` shapes the response; never catch-and-respond manually.
- Keep the single source of truth per meaning: types in `@repo/types`, DB access in the API layer only, web talks HTTP.
- After any dist-producing change (`packages/*`), rebuild that package — consumers read `dist`, not source.
