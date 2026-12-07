// Server-side only: imported by API route handlers, never by client components.
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Database, Food, LogEntry } from "./types";
import { scaleFood } from "./nutrition";

/**
 * A tiny file-backed database: one JSON file on disk.
 *
 * Why not SQLite? better-sqlite3 needs a native build toolchain on Windows,
 * and node:sqlite depends on the Node version. A JSON file has zero native
 * dependencies, is easy to inspect, and is plenty for one person's food log.
 * All access goes through this module, so swapping in SQLite later only
 * touches this file.
 */

const DATA_DIR = process.env.CALORIE_DATA_DIR ?? path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "food-log.json");

const EMPTY_DB: Database = { version: 1, entries: [] };

// Serialize writes so two quick "Add" clicks can't overwrite each other.
let queue: Promise<unknown> = Promise.resolve();
function serialize<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

async function readDb(): Promise<Database> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Database;
    if (!parsed || !Array.isArray(parsed.entries)) return { ...EMPTY_DB, entries: [] };
    return parsed;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return { ...EMPTY_DB, entries: [] };
    throw err;
  }
}

/** Write to a temp file, then rename, so a crash never leaves half a file. */
async function writeDb(db: Database): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_FILE);
}

export async function listEntries(date: string): Promise<LogEntry[]> {
  const db = await readDb();
  return db.entries
    .filter((e) => e.date === date)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function addEntry(food: Food, servings: number, date: string): Promise<LogEntry> {
  return serialize(async () => {
    const db = await readDb();
    const entry: LogEntry = {
      id: randomUUID(),
      date,
      foodId: food.id,
      name: food.name,
      servingSize: food.servingSize,
      servings,
      ...scaleFood(food, servings),
      createdAt: new Date().toISOString(),
    };
    db.entries.push(entry);
    await writeDb(db);
    return entry;
  });
}

/** Returns true if an entry was removed. */
export function deleteEntry(id: string): Promise<boolean> {
  return serialize(async () => {
    const db = await readDb();
    const before = db.entries.length;
    db.entries = db.entries.filter((e) => e.id !== id);
    if (db.entries.length === before) return false;
    await writeDb(db);
    return true;
  });
}
