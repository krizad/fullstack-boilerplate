# Auth (Supabase Auth)

Authentication is built on **Supabase Auth** and controlled by a feature flag.
By default it is **off** — every API route is open.

## Feature flag

| Env var | App | Purpose |
| --- | --- | --- |
| `AUTH_ENABLED` | api | `"true"` → all routes require a Supabase JWT (`/health` stays public) |
| `SUPABASE_URL` | api | Supabase project URL |
| `SUPABASE_JWT_SECRET` | api | JWT secret from Supabase dashboard → Settings → API |
| `NEXT_PUBLIC_AUTH_ENABLED` | web | `"true"` → shows sign-in UI + session handling |
| `NEXT_PUBLIC_SUPABASE_URL` | web | Supabase project URL (client-side) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | web | Anon key from Supabase dashboard |

All flags live in the root `.env` (see `.env.example`) and are passed through
Turbo (`turbo.json` → `globalEnv`).

## Enabling auth

1. Create a Supabase project.
2. Grab the JWT secret (Project Settings → API → JWT Settings) and the anon key
   (Project Settings → API Keys).
3. In root `.env`:

   ```bash
   AUTH_ENABLED="true"
   SUPABASE_URL="https://<project-ref>.supabase.co"
   SUPABASE_JWT_SECRET="<jwt-secret>"
   NEXT_PUBLIC_AUTH_ENABLED="true"
   NEXT_PUBLIC_SUPABASE_URL="https://<project-ref>.supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="<anon-key>"
   ```

4. Restart `pnpm dev`.

## How it works

- **API**: a global `AuthGuard` (`apps/api/src/auth/`) verifies the bearer
  token with `jose` (HS256, signed by the Supabase JWT secret) and exposes the
  user via `@CurrentUser()`. Mark routes public with `@Public()`. Swagger shows
  the bearer auth at `/docs`.
- **Web**: `src/lib/supabase/` holds the `@supabase/ssr` browser/server clients
  and the session-refresh proxy (`src/proxy.ts`). `/login` signs in with email
  + password; the home page shows the session and attaches the access token
  when calling the API.

## Built-in decorators

| Decorator | Import | Purpose |
| --- | --- | --- |
| `@Public()` | `src/auth` | Route is open even when `AUTH_ENABLED=true` |
| `@CurrentUser()` | `src/auth` | Injects the authenticated `AuthUser` from the JWT |
| `@CurrentUserId()` | `src/auth` | Injects just `user.id` |
| `@Roles(...roles)` | `src/auth` | Restricts a route to roles (pairs with `@UseGuards(RolesGuard)`) |
| `@Pagination()` | `src/common` | Parses `?page=&limit=` into `{ page, limit, skip }` (defaults 1/20, max 100) |

Example — admin-only + paginated list:

```ts
@Get()
findAll(@Pagination() pagination: PaginationParams): Promise<Paginated<User>> {
  return this.usersService.findAll(pagination);
}

@Post()
@UseGuards(RolesGuard)
@Roles('admin', 'service_role')
create(@Body() createUserDto: CreateUserDto): Promise<User> {
  return this.usersService.create(createUserDto);
}
```

`GET /users` returns `{ data, meta: { page, limit, total } }`
(`Paginated<T>` from `@repo/types`). Role checks also respect the feature
flag — with `AUTH_ENABLED=false` everything passes.

## Testing the guard locally without Supabase

You can sign a token yourself against any secret:

```bash
node -e "
const { SignJWT } = require('jose');
new SignJWT({ email: 'test@example.com', role: 'authenticated' })
  .setProtectedHeader({ alg: 'HS256' })
  .setSubject('user-123')
  .setIssuedAt()
  .setExpirationTime('1h')
  .sign(new TextEncoder().encode('test-secret'))
  .then(t => console.log(t))
"
```

Then start the API with `AUTH_ENABLED=true SUPABASE_JWT_SECRET=test-secret` and
curl `/users` with/without `Authorization: Bearer <token>` → 200/401.
