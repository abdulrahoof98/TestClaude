import type { Food, LogEntry, Totals } from "./types";

/** Round to one decimal place, avoiding floating-point noise like 12.600000001. */
export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** Nutrition for `servings` of a food. Calories are whole numbers. */
export function scaleFood(food: Food, servings: number): Totals {
  return {
    calories: Math.round(food.calories * servings),
    protein: round1(food.protein * servings),
    carbs: round1(food.carbs * servings),
    fat: round1(food.fat * servings),
  };
}

export function sumTotals(entries: Pick<LogEntry, keyof Totals>[]): Totals {
  const t = entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein: acc.protein + e.protein,
      carbs: acc.carbs + e.carbs,
      fat: acc.fat + e.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
  return {
    calories: Math.round(t.calories),
    protein: round1(t.protein),
    carbs: round1(t.carbs),
    fat: round1(t.fat),
  };
}

/** Valid servings: a finite number greater than 0 and at most 50. */
export function isValidServings(n: unknown): n is number {
  return typeof n === "number" && Number.isFinite(n) && n > 0 && n <= 50;
}
