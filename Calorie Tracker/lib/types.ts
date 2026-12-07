/** A food in the built-in catalog. Nutrition values are per one serving. */
export interface Food {
  id: string;
  name: string;
  category: FoodCategory;
  servingSize: string; // human-readable, e.g. "100 g" or "1 large (50 g)"
  calories: number; // kcal
  protein: number; // grams
  carbs: number; // grams
  fat: number; // grams
}

export type FoodCategory =
  | "Protein"
  | "Grains"
  | "Fruit"
  | "Vegetables"
  | "Dairy"
  | "Snacks"
  | "Drinks";

/**
 * One row in the food log. Nutrition is copied from the catalog at the time
 * of logging, so editing the catalog later never rewrites history.
 */
export interface LogEntry {
  id: string;
  date: string; // local calendar day, YYYY-MM-DD
  foodId: string;
  name: string;
  servingSize: string;
  servings: number;
  calories: number; // totals for this entry (per-serving x servings)
  protein: number;
  carbs: number;
  fat: number;
  createdAt: string; // ISO timestamp
}

export interface Totals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

/** Shape of the on-disk database file. */
export interface Database {
  version: 1;
  entries: LogEntry[];
}
