import type { Totals } from "@/lib/types";

interface Props {
  totals: Totals;
  goal: number;
}

/** The headline: total calories for the day, progress to goal, and macros. */
export default function DailySummary({ totals, goal }: Props) {
  const pct = Math.min(100, Math.round((totals.calories / goal) * 100));
  const remaining = goal - totals.calories;
  const over = remaining < 0;

  // Calories from each macro (4/4/9 kcal per gram) for the split bar.
  const macroKcal = {
    protein: totals.protein * 4,
    carbs: totals.carbs * 4,
    fat: totals.fat * 9,
  };
  const macroSum = macroKcal.protein + macroKcal.carbs + macroKcal.fat;

  return (
    <section
      aria-label="Daily summary"
      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-stone-500">Calories eaten</p>
          <p className="text-5xl font-bold tabular-nums tracking-tight" data-testid="calorie-total">
            {totals.calories.toLocaleString()}
            <span className="ml-2 text-lg font-medium text-stone-400">/ {goal.toLocaleString()} kcal</span>
          </p>
        </div>
        <p className={`text-sm font-semibold ${over ? "text-red-600" : "text-emerald-700"}`}>
          {over
            ? `${Math.abs(remaining).toLocaleString()} kcal over goal`
            : `${remaining.toLocaleString()} kcal remaining`}
        </p>
      </div>

      <div
        className="mt-4 h-3 overflow-hidden rounded-full bg-stone-100"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label="Progress toward daily calorie goal"
      >
        <div
          className={`h-full rounded-full transition-all ${over ? "bg-red-500" : "bg-emerald-500"}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-3">
        <Macro label="Protein" grams={totals.protein} color="bg-sky-500" share={macroSum ? macroKcal.protein / macroSum : 0} />
        <Macro label="Carbs" grams={totals.carbs} color="bg-amber-500" share={macroSum ? macroKcal.carbs / macroSum : 0} />
        <Macro label="Fat" grams={totals.fat} color="bg-rose-500" share={macroSum ? macroKcal.fat / macroSum : 0} />
      </dl>
    </section>
  );
}

function Macro({ label, grams, color, share }: { label: string; grams: number; color: string; share: number }) {
  return (
    <div className="rounded-xl bg-stone-50 px-3 py-2.5">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
        <span className={`inline-block h-2 w-2 rounded-full ${color}`} aria-hidden />
        {label}
      </dt>
      <dd className="mt-0.5 text-lg font-semibold tabular-nums">
        {grams}
        <span className="ml-0.5 text-sm font-normal text-stone-500">g</span>
        <span className="ml-2 text-xs font-normal text-stone-400">{Math.round(share * 100)}%</span>
      </dd>
    </div>
  );
}
