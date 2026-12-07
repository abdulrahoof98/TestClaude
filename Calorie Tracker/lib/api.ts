import type { LogEntry, Totals } from "./types";

/** Typed client-side wrappers around the /api/log routes. */

export interface DayLog {
  date: string;
  entries: LogEntry[];
  totals: Totals;
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      /* no JSON body */
    }
    throw new Error(message);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export async function fetchDay(date: string): Promise<DayLog> {
  const res = await fetch(`/api/log?date=${encodeURIComponent(date)}`, { cache: "no-store" });
  return handle<DayLog>(res);
}

export async function logFood(foodId: string, servings: number, date: string): Promise<LogEntry> {
  const res = await fetch("/api/log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ foodId, servings, date }),
  });
  return handle<LogEntry>(res);
}

export async function removeEntry(id: string): Promise<void> {
  const res = await fetch(`/api/log/${encodeURIComponent(id)}`, { method: "DELETE" });
  return handle<void>(res);
}
