import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Food } from "../lib/api";

export type MealFoodEntry = {
	id: string;
	fdcId: number;
	description: string;
	portions: number;
};

type MealKey = string;

const toMealKey = (patientId: string, mealId: string): MealKey =>
	`${patientId}:${mealId}`;

// A stable reference for "no foods yet", so selectors reading getFoods()
// don't see a new array identity on every call and loop forever.
const EMPTY_FOODS: MealFoodEntry[] = [];

type MealStore = {
	foodsByMeal: Record<MealKey, MealFoodEntry[]>;
	addFood: (patientId: string, mealId: string, food: Food) => void;
	removeFood: (patientId: string, mealId: string, entryId: string) => void;
	updatePortions: (
		patientId: string,
		mealId: string,
		entryId: string,
		portions: number,
	) => void;
	getFoods: (patientId: string, mealId: string) => MealFoodEntry[];
};

export const useMealStore = create<MealStore>()(
	persist(
		(set, get) => ({
			foodsByMeal: {},

			addFood: (patientId, mealId, food) => {
				const key = toMealKey(patientId, mealId);

				set((state) => {
					const foods = state.foodsByMeal[key] ?? [];

					// Adding a food that is already in the meal adds one more
					// portion instead of a second row with the same food.
					if (foods.some((entry) => entry.fdcId === food.fdcId)) {
						return {
							foodsByMeal: {
								...state.foodsByMeal,
								[key]: foods.map((entry) =>
									entry.fdcId === food.fdcId
										? { ...entry, portions: entry.portions + 1 }
										: entry,
								),
							},
						};
					}

					const entry: MealFoodEntry = {
						id: crypto.randomUUID(),
						fdcId: food.fdcId,
						description: food.description,
						portions: 1,
					};

					return {
						foodsByMeal: {
							...state.foodsByMeal,
							[key]: [...foods, entry],
						},
					};
				});
			},

			removeFood: (patientId, mealId, entryId) => {
				const key = toMealKey(patientId, mealId);

				set((state) => ({
					foodsByMeal: {
						...state.foodsByMeal,
						[key]: (state.foodsByMeal[key] ?? []).filter(
							(entry) => entry.id !== entryId,
						),
					},
				}));
			},

			updatePortions: (patientId, mealId, entryId, portions) => {
				const key = toMealKey(patientId, mealId);

				set((state) => ({
					foodsByMeal: {
						...state.foodsByMeal,
						[key]: (state.foodsByMeal[key] ?? []).map((entry) =>
							entry.id === entryId
								? { ...entry, portions: Math.max(0.25, portions) }
								: entry,
						),
					},
				}));
			},

			getFoods: (patientId, mealId) =>
				get().foodsByMeal[toMealKey(patientId, mealId)] ?? EMPTY_FOODS,
		}),
		{
			name: "clinical-meal-planner-meals",
			storage: createJSONStorage(() => localStorage),
			partialize: (state) => ({
				foodsByMeal: state.foodsByMeal,
			}),
		},
	),
);
