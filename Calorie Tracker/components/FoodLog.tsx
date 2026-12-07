"use client";

import type { LogEntry, Totals } from "@/lib/types";

interface Props {
  entries: LogEntry[];
  totals: Totals;
  loading: boolean;
  pendingDelete: string | null;
  onRemove: (id: string) => void;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/** The day's log: what was eaten, when, and per-item nutrition. */
export default function FoodLog({ entries, totals, loading, pendingDelete, onRemove }: Props) {
  return (
    <section aria-labelledby="log-heading" className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-baseline justify-between">
        <h2 id="log-heading" className="text-lg font-semibold">
          Food log
        </h2>
        <span className="text-sm text-stone-500">
          {entries.length} {entries.length === 1 ? "item" : "items"}
        </span>
      </div>

      {loading && entries.length === 0 ? (
        <p className="py-10 text-center text-sm text-stone-400">Loading…</p>
      ) : entries.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-stone-600">Nothing logged yet.</p>
          <p className="mt-1 text-sm text-stone-400">Add a food from the list to get started.</p>
        </div>
      ) : (
        <>
          <ul className="mt-3 divide-y divide-stone-100" aria-label="Logged foods">
            {entries.map((e) => (
              <li key={e.id} className={`flex items-center gap-3 py-3 ${pendingDelete === e.id ? "opacity-40" : ""}`}>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {e.name}
                    {e.servings !== 1 && <span className="ml-1.5 text-stone-500">× {e.servings}</span>}
                  </p>
                  <p className="text-xs text-stone-500">
                    {formatTime(e.createdAt)} · {e.servingSize} · P {e.protein}g · C {e.carbs}g · F {e.fat}g
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums">{e.calories} kcal</span>
                <button
                  onClick={() => onRemove(e.id)}
                  disabled={pendingDelete === e.id}
                  aria-label={`Remove ${e.name}`}
                  className="h-8 w-8 rounded-lg text-stone-400 hover:bg-red-50 hover:text-red-600"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex justify-between border-t border-stone-200 pt-3 text-sm font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{totals.calories.toLocaleString()} kcal</span>
          </div>
        </>
      )}
    </section>
  );
}
