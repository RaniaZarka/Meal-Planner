import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Food } from "../lib/api";

export type MealFoodEntry = {
	id: string;
	fdcId: number;
	description: string;
};

type MealKey = string;

const toMealKey = (patientId: string, mealId: string): MealKey =>
	`${patientId}:${mealId}`;

type MealStore = {
	foodsByMeal: Record<MealKey, MealFoodEntry[]>;
	addFood: (patientId: string, mealId: string, food: Food) => void;
	removeFood: (patientId: string, mealId: string, entryId: string) => void;
	getFoods: (patientId: string, mealId: string) => MealFoodEntry[];
};

export const useMealStore = create<MealStore>()(
	persist(
		(set, get) => ({
			foodsByMeal: {},

			addFood: (patientId, mealId, food) => {
				const key = toMealKey(patientId, mealId);
				const entry: MealFoodEntry = {
					id: crypto.randomUUID(),
					fdcId: food.fdcId,
					description: food.description,
				};

				set((state) => ({
					foodsByMeal: {
						...state.foodsByMeal,
						[key]: [...(state.foodsByMeal[key] ?? []), entry],
					},
				}));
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

			getFoods: (patientId, mealId) =>
				get().foodsByMeal[toMealKey(patientId, mealId)] ?? [],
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
