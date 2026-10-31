// Shared types for the meal planner (task 3).
// Patient stays in src/data/patients.ts, so it is only re-exported here.
// MealFoodEntry is what src/stores/mealStore.ts saves for each food in a meal.
import type { MealFoodEntry } from "../stores/mealStore";

export type { Patient } from "../data/patients";

// Nutrient amounts for one portion. A nutrient USDA doesn't have stays
// undefined, never 0.
export type Nutrients = {
	carbs?: number; // g
	protein?: number; // g
	potassium?: number; // mg
	phosphorus?: number; // mg
};

// A food with clean nutrient values, made from the raw USDA food
// (the raw type is `Food` in src/lib/api.ts, so import that one as `UsdaFood`).
export type Food = {
	fdcId: number;
	description: string;
	dataType?: string;
	brandOwner?: string;
	ingredients?: string;
} & Nutrients;

// Matches the $mealId segment in the URL, e.g. /patients/A/meals/lunch
export type MealId = "breakfast" | "lunch" | "dinner";

export const MEAL_IDS: MealId[] = ["breakfast", "lunch", "dinner"];

export const MEAL_LABELS: Record<MealId, string> = {
	breakfast: "Breakfast",
	lunch: "Lunch",
	dinner: "Dinner",
};

// One food in a meal: the entry the store saves, plus nutrients, portions
// (task 16) and the accepted-warning fields (task 23).
export type MealFood = MealFoodEntry &
	Nutrients & {
		portions: number;
		ingredients?: string;
		accepted?: boolean;
		warnings?: string[];
	};

export type Meal = {
	id: MealId;
	foods: MealFood[];
};
