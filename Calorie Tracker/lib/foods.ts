import type { Food } from "./types";

/**
 * Built-in catalog of common foods. Values are typical figures from USDA
 * FoodData Central, rounded; real products vary by brand and preparation.
 */
export const FOODS: Food[] = [
  // Protein
  { id: "chicken-breast", name: "Chicken breast, grilled", category: "Protein", servingSize: "100 g", calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: "egg", name: "Egg, whole", category: "Protein", servingSize: "1 large (50 g)", calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8 },
  { id: "salmon", name: "Salmon, baked", category: "Protein", servingSize: "100 g", calories: 206, protein: 22, carbs: 0, fat: 12 },
  { id: "ground-beef", name: "Ground beef, 90% lean", category: "Protein", servingSize: "100 g", calories: 217, protein: 26, carbs: 0, fat: 12 },
  { id: "tuna", name: "Tuna, canned in water", category: "Protein", servingSize: "1 can (142 g)", calories: 120, protein: 26, carbs: 0, fat: 1 },
  { id: "tofu", name: "Tofu, firm", category: "Protein", servingSize: "100 g", calories: 144, protein: 17, carbs: 3, fat: 9 },
  { id: "black-beans", name: "Black beans, cooked", category: "Protein", servingSize: "1/2 cup (86 g)", calories: 114, protein: 7.6, carbs: 20, fat: 0.5 },

  // Grains
  { id: "white-rice", name: "White rice, cooked", category: "Grains", servingSize: "1 cup (158 g)", calories: 205, protein: 4.3, carbs: 45, fat: 0.4 },
  { id: "brown-rice", name: "Brown rice, cooked", category: "Grains", servingSize: "1 cup (195 g)", calories: 216, protein: 5, carbs: 45, fat: 1.8 },
  { id: "oatmeal", name: "Oatmeal, cooked", category: "Grains", servingSize: "1 cup (234 g)", calories: 166, protein: 5.9, carbs: 28, fat: 3.6 },
  { id: "whole-wheat-bread", name: "Whole wheat bread", category: "Grains", servingSize: "1 slice (32 g)", calories: 81, protein: 4, carbs: 14, fat: 1.1 },
  { id: "pasta", name: "Pasta, cooked", category: "Grains", servingSize: "1 cup (140 g)", calories: 220, protein: 8, carbs: 43, fat: 1.3 },
  { id: "tortilla", name: "Flour tortilla", category: "Grains", servingSize: "1 medium (45 g)", calories: 140, protein: 3.7, carbs: 23, fat: 3.5 },

  // Fruit
  { id: "banana", name: "Banana", category: "Fruit", servingSize: "1 medium (118 g)", calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { id: "apple", name: "Apple", category: "Fruit", servingSize: "1 medium (182 g)", calories: 95, protein: 0.5, carbs: 25, fat: 0.3 },
  { id: "orange", name: "Orange", category: "Fruit", servingSize: "1 medium (131 g)", calories: 62, protein: 1.2, carbs: 15, fat: 0.2 },
  { id: "blueberries", name: "Blueberries", category: "Fruit", servingSize: "1 cup (148 g)", calories: 84, protein: 1.1, carbs: 21, fat: 0.5 },
  { id: "strawberries", name: "Strawberries", category: "Fruit", servingSize: "1 cup (152 g)", calories: 49, protein: 1, carbs: 12, fat: 0.5 },
  { id: "avocado", name: "Avocado", category: "Fruit", servingSize: "1/2 fruit (100 g)", calories: 160, protein: 2, carbs: 8.5, fat: 15 },

  // Vegetables
  { id: "broccoli", name: "Broccoli, steamed", category: "Vegetables", servingSize: "1 cup (156 g)", calories: 55, protein: 3.7, carbs: 11, fat: 0.6 },
  { id: "spinach", name: "Spinach, raw", category: "Vegetables", servingSize: "2 cups (60 g)", calories: 14, protein: 1.7, carbs: 2.2, fat: 0.2 },
  { id: "sweet-potato", name: "Sweet potato, baked", category: "Vegetables", servingSize: "1 medium (114 g)", calories: 103, protein: 2.3, carbs: 24, fat: 0.2 },
  { id: "carrots", name: "Carrots, raw", category: "Vegetables", servingSize: "1 medium (61 g)", calories: 25, protein: 0.6, carbs: 6, fat: 0.1 },
  { id: "potato", name: "Potato, baked", category: "Vegetables", servingSize: "1 medium (173 g)", calories: 161, protein: 4.3, carbs: 37, fat: 0.2 },

  // Dairy
  { id: "milk-2", name: "Milk, 2%", category: "Dairy", servingSize: "1 cup (244 g)", calories: 122, protein: 8, carbs: 12, fat: 4.8 },
  { id: "greek-yogurt", name: "Greek yogurt, plain nonfat", category: "Dairy", servingSize: "170 g", calories: 100, protein: 17, carbs: 6, fat: 0.7 },
  { id: "cheddar", name: "Cheddar cheese", category: "Dairy", servingSize: "1 oz (28 g)", calories: 114, protein: 7, carbs: 0.4, fat: 9.4 },
  { id: "cottage-cheese", name: "Cottage cheese, 2%", category: "Dairy", servingSize: "1/2 cup (113 g)", calories: 92, protein: 12, carbs: 5, fat: 2.5 },

  // Snacks
  { id: "almonds", name: "Almonds", category: "Snacks", servingSize: "1 oz (28 g)", calories: 164, protein: 6, carbs: 6, fat: 14 },
  { id: "peanut-butter", name: "Peanut butter", category: "Snacks", servingSize: "2 tbsp (32 g)", calories: 188, protein: 8, carbs: 6, fat: 16 },
  { id: "dark-chocolate", name: "Dark chocolate, 70-85%", category: "Snacks", servingSize: "1 oz (28 g)", calories: 170, protein: 2.2, carbs: 13, fat: 12 },
  { id: "protein-bar", name: "Protein bar", category: "Snacks", servingSize: "1 bar (60 g)", calories: 210, protein: 20, carbs: 22, fat: 7 },

  // Drinks
  { id: "orange-juice", name: "Orange juice", category: "Drinks", servingSize: "1 cup (248 g)", calories: 112, protein: 1.7, carbs: 26, fat: 0.5 },
  { id: "coffee-black", name: "Coffee, black", category: "Drinks", servingSize: "1 cup (240 ml)", calories: 2, protein: 0.3, carbs: 0, fat: 0 },
  { id: "protein-shake", name: "Whey protein shake (water)", category: "Drinks", servingSize: "1 scoop (30 g)", calories: 120, protein: 24, carbs: 3, fat: 1.5 },
];

const FOODS_BY_ID = new Map(FOODS.map((f) => [f.id, f]));

export function getFoodById(id: string): Food | undefined {
  return FOODS_BY_ID.get(id);
}

/**
 * Case-insensitive search across name and category. Every word in the query
 * must match somewhere, so "rice brown" finds "Brown rice, cooked".
 */
export function searchFoods(query: string, foods: Food[] = FOODS): Food[] {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return foods;
  return foods.filter((f) => {
    const haystack = `${f.name} ${f.category}`.toLowerCase();
    return words.every((w) => haystack.includes(w));
  });
}
