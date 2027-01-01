# HookRelay

Webhook delivery service: receive an event, store it, deliver it to the user's endpoints.
Built so far: auth, sources, event ingest, destinations, connections. Delivery tables are in the contract; the worker is not written yet.

@AGENTS.md

## Check versions first

Next.js and Prisma here are newer than most training data. Before answering or writing code, check the installed version in `node_modules/<package>/package.json` and read its installed docs:
- Next.js: `node_modules/next/dist/docs/`
- Prisma: `prisma-8.md`, `node_modules/@prisma/orm-postgres/README.md`, and the `.d.mts` types in its `dist/`

## Stack

- Next.js 16 (App Router, `cacheComponents` on), React 19, TypeScript (strict), Tailwind CSS 4
- PostgreSQL 16 with Docker Compose
- Prisma 8 release candidate. The CLI (`prisma`) and the `@prisma/orm-*` packages can be on different rc versions.
- Zod 4, jose (JWT session cookie), @node-rs/argon2 (password hashing)
- Tests: `node:test` run through `tsx`

## Folders

- `app/`: pages and API routes (`api/ingest/[token]`, `api/health`)
- `features/<name>/`: `actions.ts` (server actions), `queries.ts` (reads), `schemas.ts` (Zod), `components/`
- `lib/`: shared code: `env`, `session`, `dal` (current user), `password`, `http` (body size limit), `db-errors`, `ssrf`
- `src/prisma/`: contract and database client (`db.ts`)
- `migrations/`: generated migrations and snapshots
- `proxy.ts`: redirects visitors without a session cookie to `/login`. It does not verify the session.
- `scripts/`: one-off scripts

## Commands

- `docker compose up -d db`: start Postgres (`docker compose up` also starts the app)
- `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`
- `npm test`: runs `lib/*.test.ts`
- `npm run db:emit`: regenerate the contract files
- `npm run db:plan`, `npm run db:migrate`, `npm run db:status`: create, apply and check migrations
- `npm run worker`: points to `worker/index.ts`, which does not exist yet

## Database

- The schema is `src/prisma/contract.prisma`. There is no `schema.prisma`.
- After a schema change: `db:emit`, then `db:plan`, then `db:migrate`. Commit the contract files and migrations together.
- Never edit `contract.json` or `contract.d.ts` by hand; they are generated.
- Queries look like `db.orm.public.Source.where({ id, userId }).first()`.
- Models are PascalCase, fields camelCase, columns snake_case through `@map`.

## Conventions

- Import from the project root with `@/`.
- Server actions call `requireUser()` first, then validate the form data with Zod.
- Queries on user-owned data filter by `userId`, or check the parent source's owner first.
- Let the database enforce uniqueness, then catch the error with `isUniqueViolation()`.
- Read request bodies with `readBodyWithLimit()`. Store webhook bodies as raw bytes.
- Destination URLs go through `validateDestinationUrl()` in `lib/ssrf.ts`.
- New environment variables go in `lib/env.ts` and `.env.example`.
