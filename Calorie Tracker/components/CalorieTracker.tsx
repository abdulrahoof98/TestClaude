"use client";

import { useCallback, useEffect, useState } from "react";
import type { LogEntry, Totals } from "@/lib/types";
import { fetchDay, logFood, removeEntry } from "@/lib/api";
import { todayLocal } from "@/lib/dates";
import DateNav from "./DateNav";
import DailySummary from "./DailySummary";
import FoodSearch from "./FoodSearch";
import FoodLog from "./FoodLog";

const EMPTY_TOTALS: Totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
const DAILY_CALORIE_GOAL = 2000;

/**
 * Top-level client component. Owns the selected date and that day's log,
 * and passes data and callbacks down to the presentational components.
 */
export default function CalorieTracker() {
  // The date comes from the browser's clock, so it is set after mount to keep
  // server and client HTML identical.
  const [date, setDate] = useState<string | null>(null);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [totals, setTotals] = useState<Totals>(EMPTY_TOTALS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  useEffect(() => {
    setDate(todayLocal());
  }, []);

  const load = useCallback(async (d: string) => {
    setLoading(true);
    try {
      const day = await fetchDay(d);
      setEntries(day.entries);
      setTotals(day.totals);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (date) void load(date);
  }, [date, load]);

  const handleAdd = useCallback(
    async (foodId: string, servings: number) => {
      if (!date) return;
      try {
        await logFood(foodId, servings, date);
        await load(date);
      } catch (e) {
        setError((e as Error).message);
        throw e;
      }
    },
    [date, load],
  );

  const handleRemove = useCallback(
    async (id: string) => {
      if (!date) return;
      setPendingDelete(id);
      try {
        await removeEntry(id);
        await load(date);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setPendingDelete(null);
      }
    },
    [date, load],
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Calorie Tracker</h1>
          <p className="text-sm text-stone-500">Log what you eat. Totals update as you go.</p>
        </div>
        {date && <DateNav date={date} onChange={setDate} />}
      </header>

      <DailySummary totals={totals} goal={DAILY_CALORIE_GOAL} />

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <span>{error}</span>
          <button className="font-medium underline" onClick={() => setError(null)}>
            Dismiss
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <FoodSearch onAdd={handleAdd} disabled={!date} />
        <FoodLog
          entries={entries}
          totals={totals}
          loading={loading}
          pendingDelete={pendingDelete}
          onRemove={handleRemove}
        />
      </div>
    </main>
  );
}
