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

// Limit warnings look like "Carbs would go over the limit: 51 g for the
// day...". A new one for the same limit replaces the old one, so accepting
// it again updates the numbers instead of adding another line. Other
// warnings (allergies, missing data) are only matched by their full text.
const LIMIT_TITLE_END = "would go over the limit:";
const warningTitle = (warning: string) => {
	const end = warning.indexOf(LIMIT_TITLE_END);
	return end === -1 ? warning : warning.slice(0, end + LIMIT_TITLE_END.length);
};

export const isLimitWarningText = (warning: string) =>
	warning.includes(LIMIT_TITLE_END);

const mergeWarnings = (existing: string[], added: string[]): string[] => {
	const addedTitles = new Set(added.map(warningTitle));
	return [
		...existing.filter((warning) => !addedTitles.has(warningTitle(warning))),
		...added,
	];
};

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

	// Keeps accepted limit warnings in step with the meal: a limit that is
	// still over gets its latest numbers, and a limit that is no longer over
	// (for example after removing a food) is dropped.
	syncLimitWarnings: (
		patientId: string,
		mealId: string,
		entryId: string,
		limitWarningsNow: string[],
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
										// Portions are 100 g units. Round to whole grams
										// and keep at least 5 g.
										portions: Math.max(0.05, Math.round(portions * 100) / 100),
										...(acceptedWarnings?.length
											? {
													acceptedWarnings: mergeWarnings(
														entry.acceptedWarnings ?? [],
														acceptedWarnings,
													),
												}
											: {}),
									}
								: entry,
						),
					},
				}));
			},

			syncLimitWarnings: (patientId, mealId, entryId, limitWarningsNow) => {
				const key = toMealKey(patientId, mealId);
				const entry = (get().foodsByMeal[key] ?? []).find(
					(item) => item.id === entryId,
				);
				const accepted = entry?.acceptedWarnings ?? [];
				if (!accepted.some(isLimitWarningText)) return;

				const latestByTitle = new Map(
					limitWarningsNow.map((warning) => [warningTitle(warning), warning]),
				);
				const next = accepted.flatMap((warning) => {
					if (!isLimitWarningText(warning)) return [warning];
					const latest = latestByTitle.get(warningTitle(warning));
					return latest ? [latest] : [];
				});

				// Only save when something changed, so this doesn't loop
				if (JSON.stringify(next) === JSON.stringify(accepted)) return;

				set((state) => ({
					foodsByMeal: {
						...state.foodsByMeal,
						[key]: (state.foodsByMeal[key] ?? []).map((item) =>
							item.id === entryId ? { ...item, acceptedWarnings: next } : item,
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
