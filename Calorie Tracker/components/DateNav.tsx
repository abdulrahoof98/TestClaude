"use client";

import { formatDateLabel, shiftDate, todayLocal } from "@/lib/dates";

interface Props {
  date: string;
  onChange: (date: string) => void;
}

export default function DateNav({ date, onChange }: Props) {
  const today = todayLocal();
  const isToday = date === today;

  return (
    <nav aria-label="Choose day" className="flex items-center gap-2">
      <button
        aria-label="Previous day"
        onClick={() => onChange(shiftDate(date, -1))}
        className="h-9 w-9 rounded-lg border border-stone-200 bg-white text-lg leading-none hover:bg-stone-100"
      >
        ‹
      </button>
      <span className="min-w-28 text-center text-sm font-semibold" aria-live="polite">
        {formatDateLabel(date, today)}
      </span>
      <button
        aria-label="Next day"
        onClick={() => onChange(shiftDate(date, 1))}
        disabled={isToday}
        className="h-9 w-9 rounded-lg border border-stone-200 bg-white text-lg leading-none hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        ›
      </button>
      {!isToday && (
        <button
          onClick={() => onChange(today)}
          className="rounded-lg px-2 py-1 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
        >
          Today
        </button>
      )}
    </nav>
  );
}
