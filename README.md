# Nexora

AI-assisted job recruitment platform. Monorepo managed with npm workspaces.

## Structure

- client: Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui foundation
- server: Express 5 API, TypeScript
- packages/contracts: canonical enums, status labels, and API schemas shared by both apps
- e2e: end-to-end tests (placeholder)
- docs: design and architecture decisions

## Requirements

- Node.js 24 LTS (22.12 or later is supported)
- npm 10.9 or later

## Local development

1. Install dependencies from the repository root: `npm install`
2. Copy `server/.env.example` to `server/.env`
3. Copy `client/.env.example` to `client/.env.local`
4. Start everything: `npm run dev`

Ports: web on 3000, API on 4000. Health checks: `/health` and `/api/v1/health` on the API, and `/health` on the web app.

## Scripts (run from the repository root)

- `npm run dev`: contracts watcher, API, and web app together
- `npm run build`: build all workspaces
- `npm run check`: format check, lint, typecheck, tests, brand asset check
- `npm run format`: format all files
- `npm run brand:check`: validate the logo SVG assets
