"use client";

import { useMemo, useState } from "react";
import type { Food, FoodCategory } from "@/lib/types";
import { FOODS, searchFoods } from "@/lib/foods";

const CATEGORIES: ("All" | FoodCategory)[] = [
  "All",
  "Protein",
  "Grains",
  "Fruit",
  "Vegetables",
  "Dairy",
  "Snacks",
  "Drinks",
];

interface Props {
  onAdd: (foodId: string, servings: number) => Promise<void>;
  disabled?: boolean;
}

/** Search box, category filter, and the list of foods with quick-add buttons. */
export default function FoodSearch({ onAdd, disabled }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const results = useMemo(() => {
    const pool = category === "All" ? FOODS : FOODS.filter((f) => f.category === category);
    return searchFoods(query, pool);
  }, [query, category]);

  return (
    <section aria-labelledby="add-food-heading" className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
      <h2 id="add-food-heading" className="text-lg font-semibold">
        Add food
      </h2>

      <label htmlFor="food-search" className="sr-only">
        Search foods
      </label>
      <input
        id="food-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search foods, e.g. chicken, rice, banana"
        autoComplete="off"
        className="mt-3 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      />

      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              category === c ? "bg-emerald-600 text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <ul className="mt-4 max-h-[32rem] divide-y divide-stone-100 overflow-y-auto pr-1" aria-label="Food results">
        {results.length === 0 ? (
          <li className="py-8 text-center text-sm text-stone-500">No foods match “{query}”.</li>
        ) : (
          results.map((food) => <FoodRow key={food.id} food={food} onAdd={onAdd} disabled={disabled} />)
        )}
      </ul>
    </section>
  );
}

function FoodRow({ food, onAdd, disabled }: { food: Food; onAdd: Props["onAdd"]; disabled?: boolean }) {
  const [servings, setServings] = useState(1);
  const [status, setStatus] = useState<"idle" | "saving" | "added">("idle");

  const valid = Number.isFinite(servings) && servings > 0 && servings <= 50;

  async function add() {
    if (!valid) return;
    setStatus("saving");
    try {
      await onAdd(food.id, servings);
      setStatus("added");
      setServings(1);
      setTimeout(() => setStatus("idle"), 1200);
    } catch {
      setStatus("idle");
    }
  }

  const step = (delta: number) =>
    setServings((s) => Math.min(50, Math.max(0.5, Math.round(((Number.isFinite(s) ? s : 1) + delta) * 2) / 2)));

  return (
    <li className="flex items-center gap-2 py-3 sm:gap-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{food.name}</p>
        <p className="text-xs text-stone-500">
          {food.servingSize} · <span className="font-semibold text-stone-700">{food.calories} kcal</span> · P{" "}
          {food.protein}g · C {food.carbs}g · F {food.fat}g
        </p>
      </div>

      <div className="flex items-center rounded-lg border border-stone-200">
        <button
          aria-label={`Fewer servings of ${food.name}`}
          onClick={() => step(-0.5)}
          className="h-8 w-7 text-stone-500 hover:text-stone-900"
        >
          −
        </button>
        <input
          type="number"
          min={0.5}
          max={50}
          step={0.5}
          value={Number.isFinite(servings) ? servings : ""}
          onChange={(e) => setServings(e.target.valueAsNumber)}
          aria-label={`Servings of ${food.name}`}
          className="h-8 w-10 border-x border-stone-200 text-center text-sm tabular-nums outline-none"
        />
        <button
          aria-label={`More servings of ${food.name}`}
          onClick={() => step(0.5)}
          className="h-8 w-7 text-stone-500 hover:text-stone-900"
        >
          +
        </button>
      </div>

      <button
        onClick={add}
        disabled={disabled || !valid || status === "saving"}
        aria-label={`Add ${food.name}`}
        className={`h-8 w-16 rounded-lg text-sm font-semibold text-white transition disabled:opacity-50 ${
          status === "added" ? "bg-emerald-700" : "bg-emerald-600 hover:bg-emerald-700"
        }`}
      >
        {status === "saving" ? "…" : status === "added" ? "Added" : "Add"}
      </button>
    </li>
  );
}
