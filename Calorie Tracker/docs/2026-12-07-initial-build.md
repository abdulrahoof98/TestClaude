# 2026-12-07 — Initial build

## Summary

Built the first version of the calorie tracker from an empty folder: a
single-page Next.js app with a 35-food searchable catalog, per-day food log,
calorie total, macro breakdown, and a local file database.

## Architecture plan

### UI flow

```
┌──────────────────────────────────────────────────────────┐
│ Calorie Tracker                       ‹  Today  ›        │  DateNav
├──────────────────────────────────────────────────────────┤
│ Calories eaten  680 / 2,000 kcal    1,320 kcal remaining │  DailySummary
│ [██████████░░░░░░░░░░░░░░░░░░░]                          │
│ Protein 40.9g | Carbs 117g | Fat 4.8g                    │
├─────────────────────────────┬────────────────────────────┤
│ Add food                    │ Food log                   │
│ [search…]                   │ Chicken breast   165 kcal ×│  FoodLog
│ (All)(Protein)(Grains)…     │ White rice ×2    410 kcal ×│
│ Banana  105kcal [-1+] [Add] │ Total            680 kcal  │
│ …                           │                            │
└─────────────────────────────┴────────────────────────────┘
        FoodSearch                (stacks on mobile)
```

### Components

| Component        | Responsibility                                          |
| ---------------- | ------------------------------------------------------- |
| `CalorieTracker` | Client root. Owns `date`, `entries`, `totals`, errors. Calls the API. |
| `DateNav`        | Move between days and jump back to today.               |
| `DailySummary`   | Headline calorie total, goal progress bar, macro tiles. |
| `FoodSearch`     | Search and filter the catalog. Each row has a servings stepper and an Add button. |
| `FoodLog`        | List the day's entries with remove buttons and the total. |

State lives only in `CalorieTracker`. Children are presentational and receive
data and callbacks as props.

### Data model

```ts
Food     { id, name, category, servingSize, calories, protein, carbs, fat }  // per serving
LogEntry { id, date: "YYYY-MM-DD", foodId, name, servingSize, servings,
           calories, protein, carbs, fat,   // totals for this entry
           createdAt }
Database { version: 1, entries: LogEntry[] }  // data/food-log.json
```

### Request flow

```
Browser ──GET /api/log?date──▶ route.ts ──▶ db.listEntries ──▶ food-log.json
        ◀── {entries, totals} ─┘
Browser ──POST {foodId,servings,date}──▶ validate ▶ getFoodById ▶ scaleFood ▶ db.addEntry
Browser ──DELETE /api/log/:id──▶ db.deleteEntry
(client refetches the day after every mutation)
```

## Technical decisions

### 1. Next.js App Router with Route Handlers for the API
The brief asked for Next.js. App Router is the current default. Route Handlers
(`app/api/log/route.ts`) keep the API in the same project and process, so a
plain `npm run dev` starts everything. No separate backend.

### 2. Storage: JSON file database, not SQLite
"Local database" could be met several ways:

| Option | Rejected / chosen because |
| --- | --- |
| `localStorage` / IndexedDB | Browser-only. Data is stuck in one browser profile and invisible to the server. |
| `better-sqlite3` | Native module. On Windows it often needs Visual Studio build tools to install, which is a poor first-run experience. |
| `node:sqlite` | Built in, but stable only in newer Node versions. It would tie the app to the user's Node version. |
| Prisma / Drizzle + SQLite | Heavy setup (schema, migrations, generated client) for one table. |
| **JSON file via `lib/db.ts`** ✅ | Zero dependencies, works on any OS and Node 18+, readable in a text editor. |

Safeguards: atomic writes (temp file, then rename) and an in-process write queue
so concurrent POSTs can't clobber each other. Because the module exposes only
`listEntries` / `addEntry` / `deleteEntry`, migrating to SQLite later touches one file.

**Trade-off accepted:** each write rewrites the whole file. That's fine for
years of one person's entries (about 1 KB per 3 entries) but not for multi-user use.

### 3. Snapshot nutrition into each log entry
Entries copy name, serving size and computed totals at log time instead of
only storing `foodId`. Correcting a catalog value later won't silently rewrite
history, and totals are a simple sum.

### 4. Server-computed totals, refetch after mutations
After add or delete, the client refetches the day instead of patching local
state optimistically. That costs one extra request but keeps one source of
truth and avoids client/server drift. Local latency is negligible.

### 5. Dates as local `YYYY-MM-DD` strings
"What I ate today" means the user's local day, not UTC. The browser computes
the date and sends it with each request. Strings sort and compare correctly,
and they avoid timezone conversion bugs in storage. The date is set after mount
so server-rendered HTML matches the first client render.

### 6. Static food catalog in code
35 foods across 7 categories (USDA FoodData Central typical values, rounded).
A TypeScript array is type-checked, needs no seeding step, and can be searched
instantly on the client. The search is multi-word and order-independent
("rice brown" matches "Brown rice").

### 7. Servings as a 0.5-step stepper (0.5–50)
Most real portions are halves or whole multiples of the listed serving. The
stepper keeps entry fast, and the input still accepts typed values. The server
re-validates the range.

### 8. Tailwind CSS v4
Uses the current `@tailwindcss/postcss` setup with a one-line `@import "tailwindcss"`.
No `tailwind.config` is needed.

## Verification performed

The build environment had no npm registry access, so `next` itself could not
be installed there. The app's real source files were verified this way instead:

- **Strict TypeScript check** of `lib/` and both API route files: passed.
- **End-to-end browser test** (Playwright + Chrome) against the real
  components and route handlers, bundled with esbuild and styled with
  Tailwind v4:
  - 35 foods listed. Search for "chicken" narrows to 1 result.
  - Added chicken (165), 2× white rice (410), banana (105). Total showed 680.
  - Reload: all 3 entries and the 680 total persisted (file DB).
  - Removed banana. Total dropped to 575.
  - Previous day shows an empty log. "Today" returns to 575.
  - No console errors. Mobile layout (390 px) checked and fixed so the Add
    buttons aren't clipped.
- **API validation:** unknown food, 0 servings, and an invalid date
  (`2026-02-30`) each return 400. Deleting a missing id returns 404.

The first `npm install && npm run dev` on the target machine is the remaining
check of the Next.js wiring itself (config, routing, PostCSS).

## Not done / next

See "What's coming next" in `CLAUDE.md`.
