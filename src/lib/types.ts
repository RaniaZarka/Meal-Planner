// Shared types for the meal planner (task 3).
// Patient stays in src/data/patients.ts, so it is only re-exported here.
export type { Patient } from "../data/patients";

// A nutrient USDA doesn't have stays undefined, never 0.
export type Food = {
	id: string;
	name: string;
	ingredients?: string;
	carbs?: number; // g per portion
	protein?: number; // g per portion
	potassium?: number; // mg per portion
	phosphorus?: number; // mg per portion
};

// Matches the $mealId segment in the URL, e.g. /patients/A/meals/lunch
export type MealId = "breakfast" | "lunch" | "dinner";

export const MEAL_IDS: MealId[] = ["breakfast", "lunch", "dinner"];

export const MEAL_LABELS: Record<MealId, string> = {
	breakfast: "Breakfast",
	lunch: "Lunch",
	dinner: "Dinner",
};

export type MealFood = {
	food: Food;
	portions: number;
	accepted?: boolean; // added anyway after a warning (task 23)
	warnings?: string[];
};

export type Meal = {
	id: MealId;
	foods: MealFood[];
};