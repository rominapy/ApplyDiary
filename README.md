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

1. Create a dedicated project on [Supabase Free](https://supabase.com/dashboard).
   Under Storage, create a **private** bucket named `resumes`. Do not add public
   read or write policies. Do not expose the `applydiary` schema in the Data API.
2. [Deploy ApplyDiary on Render](https://render.com/deploy?repo=https://github.com/rominapy/ApplyDiary).
   Review the Blueprint: one Free web service, no Render database or disk.
3. Enter the following only in Render's server-side environment form:

   - `DATABASE_URL`: Supabase **Connect > Session pooler** URI (port 5432).
     Replace the password placeholder with the URL-encoded database password.
     Append `?schema=applydiary&sslmode=require` (use `&` if the URI already has a query).
   - `SUPABASE_URL`: project's HTTPS API URL.
   - `SUPABASE_SECRET_KEY`: server secret key from Supabase API Keys, not a publishable key.

4. Deploy. Startup applies Prisma migrations and checks that the bucket is private.
   Open the web service's HTTPS URL when Live. Register two test accounts, upload
   a dummy file with one, and verify it downloads only for the owner. Delete it.
   Do not add any secrets as `VITE_*` variables.

This starts an empty hosted database. Existing local or paid-host data is not
copied. Back up any existing database and upload disk before retiring old
resources. Changing this Blueprint does not guarantee old charges stop.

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
