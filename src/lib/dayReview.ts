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
// Fluid uses USDA "Water" (id 1051). It comes in grams, and 1 g of water = 1 ml.
const NUTRIENT_IDS: Record<Nutrient, number[]> = {
	carbs: [1005, 1050],
	fiber: [1079, 2033],
	sodium: [1093],
	protein: [1003],
	potassium: [1092],
	phosphorus: [1091],
	calcium: [1087],
	energy: [1008, 2047, 2048],
	fluid: [1051],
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

// Fiber only comes from plants. USDA's Foundation foods in these categories
// leave fiber out instead of listing 0, so a missing value here means 0.
const NO_FIBER_CATEGORIES = [
	"dairy and egg products",
	"poultry products",
	"pork products",
	"beef products",
	"lamb, veal, and game products",
	"finfish and shellfish products",
	"sausages and luncheon meats",
	"fats and oils",
];

export const isNoFiberFood = (food: Food) =>
	NO_FIBER_CATEGORIES.includes(
		(food.foodCategory?.description ?? "").toLowerCase(),
	);

// Returns undefined when the food has no value, so it is never counted as
// zero. The one exception is fiber in animal foods and oils (see above).
export const getNutrientAmount = (
	food: Food,
	nutrient: Nutrient,
): number | undefined => {
	for (const id of NUTRIENT_IDS[nutrient]) {
		const amount = food.foodNutrients?.find(
			(item) => item.nutrient?.id === id,
		)?.amount;
		if (amount !== undefined) return amount;
	}
	if (nutrient === "fiber" && isNoFiberFood(food)) return 0;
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

export type ReviewStatus = LimitStatus | "not-tracked" | "below-minimum";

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
		// Not reaching a minimum (for example fiber) breaks the limit too,
		// but it's a different problem than going over a maximum.
		status = "below-minimum";
		// % of the minimum reached; the badge flips this to show % missing.
		percentage = limit.min ? (total / limit.min) * 100 : null;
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
		rows.push(
			buildRow(
				`day-${limit.nutrient}`,
				NUTRIENT_LABELS[limit.nutrient],
				limit,
				sumNutrient(allEntries, detailsById, limit.nutrient),
			),
		);
	}

	return rows;
};
