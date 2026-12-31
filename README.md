# ApplyDiary

ApplyDiary is a full-stack job application tracker with a React frontend and Express API.

## Portfolio Preview



Landing Page:
![ApplyDiary dashboard](screenshots/applydiary-dashboard.png)
Dashboard:
![ApplyDiary landing](screenshots/applydiary-landing.png)
Auth flow:
![ApplyDiary login](screenshots/applydiary-login.png)

AI follow-up:
![ApplyDiary AI follow-up](screenshots/applydiary-ai.png)

## Project Structure

- `apps/web`: React + Vite client
- `apps/api`: Express + TypeScript API

## Quick Start (One Command)

1. Install dependencies

```bash
npm install
```

2. Configure environment

```bash
# Fresh checkout only: do not overwrite an existing .env.
(set -C; printf 'DATABASE_URL=postgresql://postgres:postgres@localhost:5432/careerflow\nJWT_SECRET=%s\n' "$(openssl rand -hex 32)" > apps/api/.env)
```

3. Start everything (Postgres + API + Web)

```bash
npm run dev
```

This command:
- starts PostgreSQL via Docker Compose
- applies Prisma migrations
- runs API and web dev servers together

## Manual Start (Alternative)

```bash
npm run db:up
npm --workspace apps/api run prisma:deploy
npm run dev:api
npm run dev:web
```

To stop the database container:

```bash
npm run db:down
```

## Current Scope

### Hosting at one URL

[Deploy ApplyDiary on Render](https://render.com/deploy?repo=https://github.com/rominapy/ApplyDiary).
Review the paid web service, database, and upload disk before approving.
The Blueprint generates a signing secret and connects the database automatically.

Use a Node web host with PostgreSQL and a persistent disk. Run these commands
from the repository root:

- Build: `npm ci --include=dev && npm --workspace apps/api run prisma:generate && npm run build`
- Release (before starting the new version): `npm --workspace apps/api run prisma:deploy`
- Start: `npm --workspace apps/api start`

Set `NODE_ENV=production`, `SERVE_WEB=true`, `DATABASE_URL` (the hosted
database connection string), `JWT_SECRET` (generate with `openssl rand -hex 32`),
and `CLIENT_ORIGIN` (the host's public HTTPS origin). Leave `VITE_API_URL` unset
when building so the browser uses that same origin. Set `UPLOADS_DIR` to the
persistent disk mount, outside the public web directory. Use a single instance
with that disk. The host supplies `PORT`; use `/health` for its HTTP check.
Never put database credentials or signing keys in frontend variables.

### Features

This initial scaffold includes:
- JWT auth (`/auth/register`, `/auth/login`)
- Auth-protected application CRUD (`/applications`)
- Inline edit/delete actions in the applications table
- Per-application note CRUD (`/applications/:id/notes`)
- Profile editing (`/auth/me`)
- Document uploads (`/documents`)
- AI follow-up email drafts (`/ai/followup-email`)
- Status filtering, search, and sorting
- PostgreSQL persistence via Prisma ORM

## AI (Optional)

To enable AI follow-up drafts, set the environment variable:

```
OPENAI_API_KEY=your_key_here
```
