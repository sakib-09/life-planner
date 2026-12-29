# Life Planner

A phone-first personal planner that keeps your work shifts, classes, tasks and deadlines in one
place. Open it in the morning to see today; add, edit and tick things off as you go.

It's a web app you install to your iPhone's Home Screen (a PWA), so it needs no App Store, and it
runs entirely on free tiers. Each person runs **their own copy** with their own database. Nobody
signs in to anyone else's.

> **Status:** Milestone 1 of 7 (core planner). Night check-in and task splitting, goals, a Claude
> connector, calendar feeds and reminders, and money tracking are planned.

## Features (so far)

- **Today:** today's date, your shifts and classes on a timeline, today's tasks with checkboxes,
  unfinished tasks from earlier days (never moved automatically), and deadlines due in the next 7 days
- **Plan:** the next two weeks, day by day, with how full each day is
- **Add / edit / delete** tasks, shifts, classes, deadlines and events. Overnight shifts
  (e.g. 22:00–06:00) end on the next day automatically.
- **More:** your name and time zone, export all your data as JSON, sign out
- Installable on iPhone, dark mode, works on a laptop browser too
- Single user per copy: no sign-up page, sign-ups disabled, and a database rule that blocks a second account

## Tech

| Part | Choice |
|---|---|
| App | [Next.js](https://nextjs.org) 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4 |
| Database and login | [Supabase](https://supabase.com) (Postgres + Auth), free tier |
| Hosting | [Vercel](https://vercel.com), free Hobby tier |
| Tests | Vitest (unit), pgTAP (database security), Playwright (browser) |

## Set up your own copy

You need free accounts on **GitHub**, **Supabase** and **Vercel**, and [Node.js 22+](https://nodejs.org) on your computer.

### 1. Get the code

Fork this repository on GitHub (or use it as a template), then clone your copy:

```bash
git clone https://github.com/<you>/life-planner.git
cd life-planner
npm install
```

### 2. Create the database (Supabase)

1. At [supabase.com/dashboard](https://supabase.com/dashboard) click **New project**. Name it
   `life-planner`, choose the region nearest you, click **Generate a password** and save that
   password in your password manager.
2. **Turn off sign-ups:** *Authentication → Sign In / Providers →* switch off **Allow new users to sign up** → Save.
3. **Create your login:** *Authentication → Users → Add user → Create new user*. Enter your email
   and a strong password and tick **Auto Confirm User**.
4. **Create the tables.** In your terminal, link the project and push the migrations. `login` opens a
   browser; `link` asks for the database password from step 1. The project ref is the
   `abcd…` part of your project URL.

   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```

5. Find your keys under *Project Settings → API Keys*: the **Project URL** and the
   **Publishable key** (`sb_publishable_…`).

**Recommended:** make a second project called `life-planner-test` the same way (the free plan allows
two). Preview deployments use it, so testing new features never touches your real data. To push
migrations to it, run `npx supabase link --project-ref <test-ref>` then `npx supabase db push`, and
link back to the main project afterwards.

### 3. Put the keys on your computer

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in the two values. It's git-ignored, so it never gets committed.

### 4. Deploy (Vercel)

1. At [vercel.com/new](https://vercel.com/new) import your `life-planner` repository. Keep the
   default settings (framework: Next.js).
2. Before deploying, open **Environment Variables** and add both
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`:
   - for **Production**: the values from your main project
   - for **Preview**: the values from your `life-planner-test` project (or the main one if you skipped it)
3. Click **Deploy**. Every push to `main` now updates your live app, and every other branch gets
   its own preview link.

### 5. Install it on your iPhone

1. Open your Vercel URL (e.g. `https://life-planner-xyz.vercel.app`) in **Safari**.
2. Sign in, and confirm your time zone on the welcome screen.
3. Tap the **Share** button → **Add to Home Screen** → **Add**.
4. Open it from the Home Screen icon. It runs full-screen like an app. If it asks you to sign in
   again, do so once: iOS can keep Home Screen apps' storage separate from Safari's.

## If the app says it can't reach the database

Supabase pauses free projects after about a week without activity. Your data is kept. Open
[supabase.com/dashboard](https://supabase.com/dashboard), open the project, click **Restore project**, and wait a few
minutes until it's healthy. Daily use normally prevents pausing.

## Local development

Development uses a **local** Supabase running in Docker, filled with obviously fake sample data,
so you never touch your real data. You need [Docker](https://docs.docker.com/get-docker/).

```bash
npm run db:start      # first run downloads the Supabase images
npm run dev:local     # http://localhost:3000
```

Sign in with the fake local account **demo@example.com** / **demo-password-123** (from
`supabase/seed.sql`; it only exists in the local database).

| Command | What it does |
|---|---|
| `npm run db:reset` | Rebuild the local database from migrations + sample data |
| `npm run db:types` | Regenerate TypeScript types after a schema change |
| `npm run check` | Type check, lint and unit tests |
| `npm run test:db` | Database security tests (needs `db:start`) |
| `npm run test:e2e` | Browser tests at iPhone size (needs `db:start`; first run: `npx playwright install chromium`) |
| `npm run dev` | Dev server against whatever is in `.env.local` (your real project) |

## How it's secured

- **Row-level security** on every table: the database itself only returns rows whose `user_id`
  matches the signed-in user. The publishable key in the browser can't read anything on its own.
- **One user per copy:** no sign-up page, sign-ups off in Supabase, and a trigger that rejects a second account.
- Every Server Action and API route checks the session itself, close to the data.
- The test suite proves these: `supabase/tests/database/security.test.sql` and `e2e/security.spec.ts`.
- Secrets live only in `.env.local` and the Vercel dashboard. A pre-commit hook
  (`.husky/pre-commit`) blocks commits containing keys, `.env` files, or words you list in a
  git-ignored `.private-patterns` file (e.g. your real name and email, one per line).

## Project structure

```
src/
  app/                  routes (pages, layouts, API routes, PWA manifest and icons)
  modules/
    registry.ts         list of modules; the tab bar reads it
    planner/            items: validation (schema.ts), data functions (data.ts), actions, UI
    today/              the Today screen
    settings/           name and time zone
  lib/                  Supabase clients, auth, time-zone helpers, error handling
  proxy.ts              refreshes the login session; sends signed-out visitors to /login
supabase/
  migrations/           database schema (the only way the schema changes)
  seed.sql              fake sample data for local development
  tests/database/       pgTAP security tests
e2e/                    Playwright browser tests
```

## Roadmap

1. ✅ Core planner: login, database with row-level security, Today, add/edit/complete, installable
2. Night check-in and splitting unfinished work across days, week view
3. Goals with milestones, a daily study target, progress
4. Claude connector (remote MCP server with OAuth), activity log and undo
5. Calendar feeds (iCal) and push reminders
6. Money: accounts, bills, savings goals, loans, "safe to spend"
7. Portfolio polish: screenshots, architecture diagram, demo mode, CI

## License

[MIT](LICENSE)
