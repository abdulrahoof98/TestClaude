# Calorie Tracker

A single-page web app for logging what you eat each day. Search a built-in
catalog of 35 common foods, add servings, and see the day's calories and
macros (protein, carbs, fat) update at the top. The log is saved to a local
file database, so it survives page refreshes and server restarts.

No login and no accounts. It's a single-user app meant to run on your own machine.

## Run it

```bash
npm install      # first time only
npm run dev      # http://localhost:3000
```

Other scripts:

| Command             | What it does                         |
| ------------------- | ------------------------------------ |
| `npm run build`     | Production build                     |
| `npm start`         | Serve the production build           |
| `npm run typecheck` | `tsc --noEmit` across the project    |

Requires Node.js 18.18+ (20 LTS or newer recommended).

## Tech stack

- **Next.js 15** (App Router) with **React 19**
- **TypeScript** (strict mode)
- **Tailwind CSS v4** via `@tailwindcss/postcss`
- **Storage:** a JSON file at `data/food-log.json`, read and written only by
  `lib/db.ts`. It has no native dependencies. See the decision log for why it isn't SQLite.

## Folder structure

```
app/
  layout.tsx              Root HTML shell and metadata
  page.tsx                Renders <CalorieTracker />
  globals.css             Tailwind import and small global styles
  api/log/route.ts        GET ?date=YYYY-MM-DD (list and totals), POST (add entry)
  api/log/[id]/route.ts   DELETE an entry
components/
  CalorieTracker.tsx      Client root: owns selected date, entries, errors
  DailySummary.tsx        Calorie total, goal progress bar, macro tiles
  DateNav.tsx             Previous / next day and jump to today
  FoodSearch.tsx          Search box, category chips, food rows with servings and Add
  FoodLog.tsx             The day's entries with remove buttons and total
lib/
  types.ts                Food, LogEntry, Totals, Database types
  foods.ts                Food catalog (35 items) and searchFoods()
  nutrition.ts            scaleFood(), sumTotals(), rounding, validation
  dates.ts                Local-date helpers (YYYY-MM-DD)
  db.ts                   File-backed database (server only)
  api.ts                  Typed fetch wrappers used by the client
data/
  food-log.json           Created on first add. Git-ignored.
docs/
  YYYY-MM-DD-*.md         Decision logs
```

## How it works

1. `CalorieTracker` reads today's date from the browser after mount, which
   avoids a hydration mismatch, then calls `GET /api/log?date=…`.
2. Clicking **Add** sends `POST /api/log { foodId, servings, date }`. The server
   looks up the food in `lib/foods.ts`, scales the nutrition, and stores a
   **snapshot** of the name, serving size, and totals in the entry. Later catalog
   edits therefore never change past logs.
3. After every add or delete the client refetches the day. The server is the
   single source of truth, and totals are computed server-side in `sumTotals()`.

### API

| Method | Path                    | Body / query                          | Response                    |
| ------ | ----------------------- | ------------------------------------- | --------------------------- |
| GET    | `/api/log?date=…`       | `date` = `YYYY-MM-DD`                 | `{ date, entries, totals }` |
| POST   | `/api/log`              | `{ foodId, servings (0–50], date }`   | `201` + created entry       |
| DELETE | `/api/log/:id`          | none                                  | `204`, or `404` if missing  |

Invalid input returns `400 { error }`.

### Database notes

- Writes go to a temp file and are then renamed, so a crash can't leave a half-written file.
- Writes are serialized through an in-process promise queue so rapid clicks
  don't lose entries. This is safe for one `next dev` / `next start` process.
  Don't point several server processes at the same file.
- Set `CALORIE_DATA_DIR` to store the database somewhere other than `./data`.
- To reset all data, stop the server and delete `data/food-log.json`.

## Conventions

- Nutrition values in the catalog are **per one serving**. Entries store
  **totals** (per-serving × servings). Calories are rounded to whole numbers and
  macros to one decimal.
- Dates are local calendar days as `YYYY-MM-DD` strings, never Date objects in storage.
- Components that use hooks start with `"use client"`. `lib/db.ts` must only be
  imported from API routes or other server code.
- Adding a food means adding a row to `FOODS` in `lib/foods.ts` with a unique,
  stable kebab-case `id`. Never change an existing `id`, because log entries reference it.
- The daily calorie goal is a constant (`DAILY_CALORIE_GOAL = 2000`) in
  `components/CalorieTracker.tsx`.

## What's coming next

- Editable daily calorie goal and macro targets, saved in the database
- Edit servings on an existing entry (PATCH `/api/log/:id`)
- Custom foods that users create and keep alongside the catalog
- Meal grouping (breakfast, lunch, dinner, snacks)
- Weekly history view with a calorie trend chart
- Automated tests (Vitest for `lib/`, Playwright for the UI flow)
- Optional move to SQLite (`node:sqlite`) if the log grows large. Only
  `lib/db.ts` would change.

## Docs

Decision logs live in `docs/` and are named `YYYY-MM-DD-topic.md`. Add a new
one for any significant change in architecture or dependencies.
