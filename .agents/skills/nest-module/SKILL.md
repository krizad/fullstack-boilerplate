---
name: nest-module
description: Add a new NestJS module, controller, service, or endpoint in apps/api — use when creating REST endpoints, DTOs, or API features. Triggers: endpoint, controller, service, module, dto, api, nest.
---

# nest-module

## Steps

1. Create `src/<feature>/<feature>.module.ts`, `<feature>.controller.ts`, `<feature>.service.ts` — mirror `src/users/`.
2. DTO: class-validator decorators + `@ApiProperty` (see `users/dto/create-user.dto.ts`). Register the module in `app.module.ts`.
3. Type responses with `@repo/types` wire types. Map Prisma rows via the `toUser` pattern (`users.service.ts`): `Date` → `.toISOString()`.
4. Add `@ApiTags` / `@ApiOkResponse` / `@ApiCreatedResponse` decorators.
5. Gate: `pnpm build && pnpm --filter api lint && pnpm --filter api typecheck` green.

## Rules

- Global ValidationPipe (whitelist + transform) runs automatically — declare DTO classes, never accept plain objects.
- Throw Nest `HttpException`s; `AllExceptionsFilter` shapes every response. Don't catch-and-respond manually.
- Inject `PrismaService` from `src/database/database.module.ts` (it is `@Global`).
- New shared types go in `packages/types/src/index.ts`, then `pnpm --filter @repo/types build`.
