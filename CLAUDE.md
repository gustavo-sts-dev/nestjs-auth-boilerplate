# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
pnpm i

# Development (watch mode)
pnpm start:dev

# Build
pnpm build

# Lint (auto-fix)
pnpm lint

# Tests
pnpm test                    # all unit tests
pnpm test:watch              # watch mode
pnpm test:cov                # with coverage
jest --testPathPattern=auth  # single file/module

# Migrations (requires build first — scripts do it automatically)
pnpm migration:generate src/migrations/<name>   # generate from entity diff
pnpm migration:run                              # apply pending migrations
pnpm migration:revert                           # revert last migration
pnpm migration:create src/migrations/<name>     # empty migration

# Generate a secure secret (COOKIE_SECRET, JWT secrets)
npx ts-node utils/secrets-gen.ts
```

## Environment Setup

Copy `.env.example` to `.env.local` (loaded automatically in non-production by `src/configs/env.config.ts`). Required variables:

| Variable | Notes |
|---|---|
| `NODE_ENV` | `development` \| `production` \| `test` |
| `PORT` | Default `5000` |
| `ORIGIN` | Frontend URL (e.g. `http://localhost:3000`) — used for CORS and JWT audience |
| `API_URL` | This API's URL — used as JWT issuer |
| `COOKIE_SECRET` | Min 32 chars — signs all cookies |
| `DB_*` | PostgreSQL connection params |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Min 32 chars each |
| `JWT_ACCESS_EXPIRES` / `JWT_REFRESH_EXPIRES` | Default `15m` / `7d` |

## Architecture

### Stack
NestJS 11 on Fastify 5 (not Express). Validation via Zod + nestjs-zod. ORM is TypeORM with PostgreSQL (`synchronize: false` — always use migrations). JWTs signed with HS256 via `jose`. Password hashing via `argon2id`.

### Module Structure

```
src/
  app.module.ts         # Root: wires TypeORM, Throttler, Schedule, ZodValidationPipe (global), ThrottlerGuard (global)
  main.ts               # Registers Fastify plugins: Helmet, CORS, Cookie, CSRF; mounts Swagger at /docs
  datasource.ts         # TypeORM DataSource for CLI migrations
  configs/
    env.config.ts       # Zod-parsed env — import $env everywhere instead of process.env
    cookie.config.ts    # Cookie options factory (httpOnly, signed, secure in prod, path-scoped)
  modules/
    auth/               # Signup, login, logout, refresh endpoints
    user/               # User entity, repository, service (thin wrapper)
  shared/
    dtos/user.dto.ts    # Zod schemas + nestjs-zod DTOs for user input
    interceptors/transform.interceptor.ts  # Wraps all responses: { success, data, timestamp }
    types/fastify.d.ts  # Augments FastifyRequest with user: { id, tokenJti? }
  migrations/           # TypeORM migration files
```

### Path Aliases
`@/modules/*` → `./src/modules/*`  
`@/configs/*` → `./src/configs/*`

### Auth Flow

**Tokens** are JWTs returned in **signed HTTP-only cookies** (never in the response body):
- `accessToken` cookie — path `/`, maxAge 1h
- `refreshToken` cookie — path `/auth`, maxAge 7d

**Token blacklist** (`blocked_tokens` table): on logout or token refresh, the old refresh token's `jti` is saved with a 7-day expiry. `AuthService.limparTokensExpirados()` runs a cron daily at midnight to purge expired entries.

**Guards:**
- `AccessGuard` — unsigns and verifies `accessToken` cookie, sets `req.user.id`
- `RefreshGuard` — unsigns and verifies `refreshToken` cookie, checks `jti` is not in `blocked_tokens`, sets `req.user.id` and `req.user.tokenJti`

Use `@UseGuards(AccessGuard)` for protected routes. Refresh/logout use `RefreshGuard`.

**Rate limits:** Global throttler is 40 req/min. Auth endpoints override: signup and login use stricter per-route `@Throttle` decorators (5–10 req/min).

### Response Shape

All responses are wrapped by `TransformInterceptor`:
```json
{ "success": true, "data": <controller return value>, "timestamp": "..." }
```

### Adding New Entities

1. Create entity in `src/modules/<module>/<name>.entity.ts`
2. Run `pnpm migration:generate src/migrations/<description>` to generate SQL
3. Run `pnpm migration:run` to apply
4. Entity files are auto-discovered via glob pattern in `datasource.ts`

### Swagger

API docs available at `http://localhost:5000/docs` when running locally.
