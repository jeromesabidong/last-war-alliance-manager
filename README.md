# Last War Alliance Manager

Alliance management app for Last War: Survival. Built with Next.js (App Router), TypeScript, Tailwind CSS and [shadcn/ui](https://ui.shadcn.com).

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

## Local database

MongoDB runs in Docker, so start OrbStack (or another Docker runtime) first.

```bash
npm run db:up      # start and wait until ready
npm run db:logs    # follow the logs
npm run db:down    # stop; data is kept
```

It listens on `localhost:27017` with no password and accepts connections from this computer only.
Data is kept in Docker volumes. To delete it, run `docker compose -f _docker/compose.yaml down -v`.

## Migrations

Migrations in `migrations/` own every change to the database structure. They run against `MONGODB_URI` from the shell or `.env.local`.

```bash
npm run migrate:create add-members   # new migration file
npm run migrate:status               # applied and pending
npm run migrate:up                   # apply pending
npm run migrate:down                 # revert the last one
```

- Never edit a migration that has run outside your computer. Add a new one.
- `migrate:down` can delete data. Back up production first.

## Tests

```bash
npm run db:up        # tests need the local database
npm test
npm run test:watch
```

Model tests sit beside the model (`src/models/settings.test.ts`). Each file gets its own temporary database, built by the real migrations, so tests never touch your local data. Set `TEST_MONGODB_URI` to use another server.

## Structure

- `migrations` – database migrations
- `_docker` – local MongoDB setup
- `src/app` – routes (dashboard, members, events, trackers)
- `src/components` – shared UI
- `src/components/ui` – shadcn components
- `src/hooks` – shared React hooks
- `test` – shared test helpers
- `src/data` – server-only functions that read and write data; pages and actions use these
- `src/models` – Mongoose models, used only by `src/data`
- `src/lib` – shared helpers and config

## UI

shadcn/ui is the UI framework. Read `DESIGN.md` before changing the interface.
Add components with `npx shadcn@latest add <name>`. Some files in `src/components/ui` are customized, so do not overwrite them without checking the diff.

## Deploy

Push to GitHub and import the repo in Vercel (zero config).

Set the variables from `.env.example` in Vercel, with `MONGODB_URI` and `MONGODB_DB` pointing at Atlas. They must be available to the Production environment at build time, and Atlas must accept connections from Vercel.

Production builds apply pending migrations, which also add the default data, before building (`vercel-build` in `package.json`). If a migration fails, the deploy stops. Preview builds never run migrations.

## Auth

Single shared password. Copy `.env.example` to `.env.local` and set `APP_PASSWORD` and `SESSION_SECRET`.
Set `DEBUG_MODE=true` to skip login during local development (default `false`; never enable in production).

The login page is protected by [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/). `.env.example` has test keys that always pass, for local development only.
For production, create a widget in the Cloudflare dashboard, add your domain to it, and set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` in Vercel. The site key is fixed at build time, so redeploy after changing it.
