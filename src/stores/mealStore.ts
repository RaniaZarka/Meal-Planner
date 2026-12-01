import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Food } from "../lib/api";

export type MealFoodEntry = {
	id: string;
	fdcId: number;
	description: string;
	portions: number;
	acceptedWarnings?: string[];
};

type MealKey = string;

const toMealKey = (patientId: string, mealId: string): MealKey =>
	`${patientId}:${mealId}`;

const EMPTY_FOODS: MealFoodEntry[] = [];
type MealStore = {
	foodsByMeal: Record<MealKey, MealFoodEntry[]>;

	addFood: (
		patientId: string,
		mealId: string,
		food: Food,
		acceptedWarnings?: string[],
	) => void;

	removeFood: (patientId: string, mealId: string, entryId: string) => void;

	updatePortions: (
		patientId: string,
		mealId: string,
		entryId: string,
		portions: number,
		acceptedWarnings?: string[],
	) => void;

	getFoods: (patientId: string, mealId: string) => MealFoodEntry[];
};

export const useMealStore = create<MealStore>()(
	persist(
		(set, get) => ({
			foodsByMeal: {},

			addFood: (patientId, mealId, food, acceptedWarnings = []) => {
				const key = toMealKey(patientId, mealId);

				set((state) => {
					const foods = state.foodsByMeal[key] ?? [];

					if (foods.some((entry) => entry.fdcId === food.fdcId)) {
						return {
							foodsByMeal: {
								...state.foodsByMeal,
								[key]: foods.map((entry) =>
									entry.fdcId === food.fdcId
										? {
												...entry,
												portions: entry.portions + 1,
												acceptedWarnings: [
													...new Set([
														...(entry.acceptedWarnings ?? []),
														...acceptedWarnings,
													]),
												],
											}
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
						acceptedWarnings,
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

			updatePortions: (
				patientId,
				mealId,
				entryId,
				portions,
				acceptedWarnings,
			) => {
				const key = toMealKey(patientId, mealId);

				set((state) => ({
					foodsByMeal: {
						...state.foodsByMeal,
						[key]: (state.foodsByMeal[key] ?? []).map((entry) =>
							entry.id === entryId
								? {
										...entry,
										portions: Math.max(0.25, portions),
										...(acceptedWarnings?.length
											? {
													acceptedWarnings: [
														...new Set([
															...(entry.acceptedWarnings ?? []),
															...acceptedWarnings,
														]),
													],
												}
											: {}),
									}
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
