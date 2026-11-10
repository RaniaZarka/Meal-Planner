import type { Food } from "./api";
import type { LimitStatus } from "./limitStatus";
import { evaluateLimit } from "./limitStatus";
import type { Limit, Nutrient, PatientInput } from "./patientLimits";
import { getPatientLimits } from "./patientLimits";

export const MEALS = [
	{ id: "breakfast", label: "Breakfast" },
	{ id: "lunch", label: "Lunch" },
	{ id: "dinner", label: "Dinner" },
] as const;

// A food the dietitian put in a meal (same shape as in mealStore)
export interface ReviewFoodEntry {
	fdcId: number;
	description: string;
	portions: number;
}

// USDA FoodData Central nutrient ids. Some foods use a different id for the
// same nutrient, so each nutrient has a list and the first one found wins.
const NUTRIENT_IDS: Record<Exclude<Nutrient, "fluid">, number[]> = {
	carbs: [1005, 1050],
	fiber: [1079],
	sodium: [1093],
	protein: [1003],
	potassium: [1092],
	phosphorus: [1091],
	calcium: [1087],
	energy: [1008, 2047, 2048],
};

export const NUTRIENT_LABELS: Record<Nutrient, string> = {
	carbs: "Carbs",
	fiber: "Fiber",
	sodium: "Sodium",
	protein: "Protein",
	potassium: "Potassium",
	phosphorus: "Phosphorus",
	calcium: "Calcium",
	energy: "Energy",
	fluid: "Fluid",
};

// Returns undefined when the food has no value, so it is never counted as zero
export const getNutrientAmount = (
	food: Food,
	nutrient: Nutrient,
): number | undefined => {
	if (nutrient === "fluid") return undefined;

	for (const id of NUTRIENT_IDS[nutrient]) {
		const amount = food.foodNutrients?.find(
			(item) => item.nutrient?.id === id,
		)?.amount;
		if (amount !== undefined) return amount;
	}
	return undefined;
};

export interface NutrientTotal {
	total: number;
	// Foods with no value for this nutrient
	missingFoods: string[];
}

export const sumNutrient = (
	entries: ReviewFoodEntry[],
	detailsById: Map<number, Food>,
	nutrient: Nutrient,
): NutrientTotal => {
	let total = 0;
	const missingFoods: string[] = [];

	for (const entry of entries) {
		const food = detailsById.get(entry.fdcId);
		const amount = food ? getNutrientAmount(food, nutrient) : undefined;

		if (amount === undefined) {
			missingFoods.push(entry.description);
		} else {
			total += amount * entry.portions;
		}
	}

	return { total, missingFoods };
};

// "Incomplete, no value for Vegetable soup" — shown instead of a total
export const missingDataText = (missingFoods: string[]): string =>
	missingFoods.length > 0
		? `Incomplete, no value for ${[...new Set(missingFoods)].join(", ")}`
		: "Incomplete, could not load nutrient data";

export type ReviewStatus = LimitStatus | "not-tracked";

export interface ReviewRow {
	key: string;
	label: string; // "Lunch carbs", "Protein"
	scope: "meal" | "day";
	limit: Limit;
	total: number | null;
	status: ReviewStatus;
	percentage: number | null;
	isBelowMinimum: boolean;
	missingFoods: string[];
}

const buildRow = (
	key: string,
	label: string,
	limit: Limit,
	{ total, missingFoods }: NutrientTotal,
): ReviewRow => {
	const hasMissingData = missingFoods.length > 0;
	const isBelowMinimum =
		!hasMissingData && limit.min !== undefined && total < limit.min;

	let status: ReviewStatus;
	let percentage: number | null = null;

	if (hasMissingData) {
		status = "incomplete";
	} else if (isBelowMinimum) {
		// Not reaching a minimum (for example fiber) breaks the limit too
		status = "broken";
	} else if (limit.max !== undefined) {
		const result = evaluateLimit({ total, limit: limit.max });
		status = result.status;
		percentage = result.percentage;
	} else {
		status = "safe";
	}

	return {
		key,
		label,
		scope: limit.scope,
		limit,
		total: hasMissingData ? null : total,
		status,
		percentage,
		isBelowMinimum,
		missingFoods,
	};
};

// One row for every limit: carbs for each meal first, then each day limit
export const buildReviewRows = (
	patient: PatientInput,
	foodsByMeal: Record<string, ReviewFoodEntry[]>,
	detailsById: Map<number, Food>,
): ReviewRow[] => {
	const { limits } = getPatientLimits(patient);
	const rows: ReviewRow[] = [];

	for (const limit of limits.filter((item) => item.scope === "meal")) {
		for (const meal of MEALS) {
			const entries = foodsByMeal[meal.id] ?? [];
			rows.push(
				buildRow(
					`${meal.id}-${limit.nutrient}`,
					`${meal.label} ${NUTRIENT_LABELS[limit.nutrient].toLowerCase()}`,
					limit,
					sumNutrient(entries, detailsById, limit.nutrient),
				),
			);
		}
	}

	const allEntries = MEALS.flatMap((meal) => foodsByMeal[meal.id] ?? []);

	for (const limit of limits.filter((item) => item.scope === "day")) {
		const label = NUTRIENT_LABELS[limit.nutrient];

		if (limit.nutrient === "fluid") {
			rows.push({
				key: "day-fluid",
				label,
				scope: "day",
				limit,
				total: null,
				status: "not-tracked",
				percentage: null,
				isBelowMinimum: false,
				missingFoods: [],
			});
			continue;
		}

		rows.push(
			buildRow(
				`day-${limit.nutrient}`,
				label,
				limit,
				sumNutrient(allEntries, detailsById, limit.nutrient),
			),
		);
	}

	return rows;
};
