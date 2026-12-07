# Calorie Tracker

A single-page web app for logging what you eat each day. Search a catalog of
35 common foods, add servings, and watch the day's calories and macros
(protein, carbs, fat) update. The log is saved to a local JSON file, so it
survives page refreshes and restarts.

**Try it online:** https://abdulrahoof98.github.io/TestClaude/Calorie%20Tracker/website/
(a single-file version in [`website/`](website/) that saves your log in your own browser).

![Calorie Tracker preview](Claude%20outputs/calorie-tracker-preview.png)

## Run it on your computer

**You need:** [Node.js](https://nodejs.org) 18.18 or newer (the LTS version is recommended) and Git.

1. Get the code:

   ```bash
   git clone https://github.com/abdulrahoof98/TestClaude.git
   cd "TestClaude/Calorie Tracker"
   ```

   No Git? On the repo page click **Code → Download ZIP**, unzip it, and open
   the `Calorie Tracker` folder in a terminal.

2. Install and start:

   ```bash
   npm install
   npm run dev
   ```

3. Open **http://localhost:3000** in your browser.

Your food log is stored in `data/food-log.json` on your own machine. Delete
that file (with the server stopped) to start fresh.

## Other commands

| Command             | What it does                      |
| ------------------- | --------------------------------- |
| `npm run build`     | Production build                  |
| `npm start`         | Serve the production build        |
| `npm run typecheck` | Type-check the project            |

## Tech

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4. No database
server needed. See [CLAUDE.md](CLAUDE.md) for architecture details and
[docs/](docs/) for decision logs.
