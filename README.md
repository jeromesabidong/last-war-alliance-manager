# Last War Alliance Manager

Alliance management app for Last War: Survival. Built with Next.js (App Router), TypeScript, Tailwind CSS and [shadcn/ui](https://ui.shadcn.com).

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

## Structure

- `src/app` – routes (dashboard, members, events, resources)
- `src/components` – shared UI
- `src/components/ui` – shadcn components
- `src/hooks` – shared React hooks
- `src/lib` – shared helpers and config

## UI

shadcn/ui is the UI framework. Read `DESIGN.md` before changing the interface.
Add components with `npx shadcn@latest add <name>`. Some files in `src/components/ui` are customized, so do not overwrite them without checking the diff.

## Deploy

Push to GitHub and import the repo in Vercel (zero config).

## Auth

Single shared password. Copy `.env.example` to `.env.local` and set `APP_PASSWORD` and `SESSION_SECRET`.
Set `DEBUG_MODE=true` to skip login during local development (default `false`; never enable in production).
