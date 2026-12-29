@AGENTS.md

# Life Planner: rules for Claude Code

A phone-first personal planner (PWA) for shifts, classes, tasks, deadlines, goals and money.
The owner controls it by tapping in the app and by talking to Claude through an MCP connector
that edits the same data.

## Hard rules

- **Free to run.** No paid services, no AI API calls inside the app.
- **iPhone first** (installed to the Home Screen), laptop browser second. Check layouts at 390px wide:
  large tap targets (44px+), dark mode, fast load, inputs at 16px+ so iOS doesn't zoom.
- **The app never reschedules unfinished work by itself.** It asks; the user decides (move, split, drop).
- **Modular.** Each feature is a folder under `src/modules/<name>/` holding its UI, data functions,
  validation and (later) MCP tools. `src/modules/registry.ts` lists modules; the tabs and the MCP
  server read from it. Adding a module must not require rewriting existing ones.
- **One source of logic.** Pages, Server Actions and MCP tools all call the same data functions
  (`src/modules/*/data.ts`). Never duplicate a rule in two places.
- **One user per installed copy.** No sign-up page. Sign-ups are off in Supabase, and a database
  trigger blocks a second account.
- **Time.** Store moments as UTC `timestamptz`. The time zone is a per-user setting in the database,
  never hard-coded. Calendar days are `YYYY-MM-DD` strings. Use the helpers in `src/lib/time.ts`.
- **Money** (later): integer cents, never floats. Currency is a setting.
- **Security.** Every table has `user_id` and row-level security. Every Server Action and Route
  Handler checks the session itself (`requireUser()` / `requireSetup()`). The MCP server is never
  deployed without OAuth. `source` + `external_id` is unique, so syncing twice never duplicates.

## The repo is public

- Never commit personal information: the owner's real name (beyond the GitHub username), email,
  phone, address, employer, school, schedule, goals, money, photos, calendar/feed URLs, database
  exports or keys. This covers code, comments, tests, seed data, screenshots, commit messages and issues.
- Nothing about the owner is hard-coded. Name, time zone, currency, workplace, school, feeds and
  goals are settings stored in the database. Sample data is obviously fake.
- `PLAN.md` (the private spec) and all `.env*` files except `.env.example` are git-ignored.
- The pre-commit hook (`.husky/pre-commit`) runs `scripts/check-staged.mjs` and secretlint. It
  blocks secrets, `.env` files and any word in the git-ignored `.private-patterns` file. Never bypass it.
- Commits use the repo-local identity (GitHub username + no-reply email). Review every diff for
  personal data before pushing. If unsure whether something is personal, ask first.
- If a secret is ever pushed, tell the owner immediately so they rotate it. Deleting the commit is not enough.

## Workflow

- One milestone at a time (see the owner's PLAN.md). Don't start the next until the owner confirms.
- New features go on a branch; test on the Vercel preview (which uses the separate test database);
  merge to `main` only when the owner says it works. `main` is the live app.
- Database changes only through migration files in `supabase/migrations/`. After changing the
  schema run `npm run db:reset` and `npm run db:types`.
- Small commits with clear messages. Before saying something is done, run:
  `npm run check` (types, lint, unit tests), `npm run test:db` and `npm run test:e2e`.
- Develop against the local Docker database (`npm run db:start`, `npm run dev:local`), never the
  owner's real data.
- After each milestone: update README.md, then explain simply what was built plus one concept worth learning.
- If something in the plan is wrong or not possible for free, say so plainly and propose the simplest alternative.
- Check current official docs before using a library feature. This Next.js version has breaking
  changes; read `node_modules/next/dist/docs/` first (see AGENTS.md).

## Next.js notes for this project

- Cache Components is on. User data is never cached (`"use cache"` is not used for it), so every
  device sees fresh data. Anything that reads cookies, params, searchParams or the clock must sit
  inside `<Suspense>`; the Supabase server client calls `await io()` for this reason.
- After a mutation, Server Actions call `refresh()` or `redirect()`.
- `src/proxy.ts` (formerly middleware) refreshes the session and redirects signed-out visitors.
- Forms return `FormState.values` on failure so React's form reset doesn't wipe what was typed.

## Commands

| Command | What it does |
|---|---|
| `npm run db:start` / `db:stop` | Start/stop the local Supabase database (Docker) |
| `npm run db:reset` | Rebuild the local database from migrations + fake seed data |
| `npm run db:types` | Regenerate `src/lib/supabase/database.types.ts` |
| `npm run dev:local` | Dev server against the local database |
| `npm run check` | Type check, lint, unit tests |
| `npm run test:db` | Database security tests (pgTAP) |
| `npm run test:e2e` | Browser tests (Playwright) against a local production build |
