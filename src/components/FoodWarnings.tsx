import { useQueries } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { checkFoodAllergies } from "@/lib/allergyCheck";
import { type Food, getFoodDetails } from "@/lib/api";
import {
	getNutrientAmount,
	MEALS,
	NUTRIENT_LABELS,
	type ReviewFoodEntry,
	sumNutrient,
} from "@/lib/dayReview";
import { getPatientLimits, type Nutrient } from "@/lib/patientLimits";
import { getPatientFullName } from "@/lib/patientName";
import { useMealStore } from "@/stores/mealStore";
import { usePatientStore } from "@/stores/patientStore";

export type FoodWarning = {
	id: string;
	title: string;
	detail: string;
};

const formatAmount = (value: number) =>
	Number.isInteger(value) ? String(value) : value.toFixed(1);

interface UseFoodWarningsArgs {
	patientId: string;
	mealId: string;
	food: Food | undefined;
	isInMeal: boolean;
	entryId?: string;
	portions?: number;
}

// Checks a food's name/ingredients against allergies and its nutrients
// against the patient's limits. Shared by the Food Check page and the meal
// planner's inline "pick a food" flow.
export function useFoodWarnings({
	patientId,
	mealId,
	food,
	isInMeal,
	entryId,
	portions,
}: UseFoodWarningsArgs): { warnings: FoodWarning[]; isLoading: boolean } {
	const patient = usePatientStore((state) => state.getPatient(patientId));
	const foodsByMeal = useMealStore((state) => state.foodsByMeal);

	const dayEntries = MEALS.flatMap(
		(meal) => foodsByMeal[`${patientId}:${meal.id}`] ?? [],
	);
	const dayFdcIds = [...new Set(dayEntries.map((entry) => entry.fdcId))];

	const dayFoods = useQueries({
		queries: dayFdcIds.map((fdcId) => ({
			queryKey: ["foodDetails", fdcId],
			queryFn: () => getFoodDetails(fdcId),
			staleTime: Number.POSITIVE_INFINITY,
		})),
		combine: (results) => ({
			foods: results
				.map((result) => result.data)
				.filter((item): item is Food => item !== undefined),
			isLoading: results.some((result) => result.isPending),
		}),
	});

	if (!patient || !food) {
		return { warnings: [], isLoading: !food };
	}

	const warnings: FoodWarning[] = [];
	const patientLimits = getPatientLimits(patient).limits;

	// Missing nutrient data: check the nutrients this patient has limits for,
	// or the basics when the patient has no limits. A missing value is never
	// counted as zero, so the totals would be incomplete.
	const nutrientsToCheck: Nutrient[] =
		patientLimits.length > 0
			? [...new Set(patientLimits.map((limit) => limit.nutrient))]
			: ["energy", "protein", "carbs"];
	const missingNutrients = nutrientsToCheck.filter(
		(nutrient) => getNutrientAmount(food, nutrient) === undefined,
	);

	if (missingNutrients.length > 0) {
		const names = missingNutrients
			.map((nutrient) => NUTRIENT_LABELS[nutrient].toLowerCase())
			.join(", ");
		const hasNoData = (food.foodNutrients ?? []).length === 0;

		warnings.push({
			id: "missing-nutrients",
			title: hasNoData ? "No nutrient data" : "Missing nutrient data",
			detail: hasNoData
				? "USDA has no nutrient values for this food. It won't count toward any limit, so the day totals will be incomplete."
				: `USDA has no value for ${names} in this food. ${missingNutrients.length === 1 ? "It" : "They"} won't be counted in the totals.`,
		});
	}

	for (const flag of checkFoodAllergies(food, patient.allergies)) {
		warnings.push({
			id: `allergy-${flag.key}`,
			title: `Allergy: ${flag.label}`,
			detail: `The food name or ingredients contain "${flag.matchedTerm}", and ${getPatientFullName(patient)} has a ${flag.label.toLowerCase()} allergy.`,
		});
	}

	if (!dayFoods.isLoading) {
		const detailsById = new Map<number, Food>(
			dayFoods.foods.map((item) => [item.fdcId, item]),
		);
		detailsById.set(food.fdcId, food);

		const thisFood: ReviewFoodEntry = {
			fdcId: food.fdcId,
			description: food.description,
			portions: 1,
		};
		// The food being added counts toward this meal and the day
		const extra = isInMeal ? [] : [thisFood];

		const mealEntries: ReviewFoodEntry[] = (
			foodsByMeal[`${patientId}:${mealId}`] ?? []
		).map((entry) =>
			entry.id === entryId && portions !== undefined
				? { ...entry, portions }
				: entry,
		);
		const allDayEntries: ReviewFoodEntry[] = [
			...MEALS.flatMap((meal) =>
				meal.id === mealId
					? mealEntries
					: (foodsByMeal[`${patientId}:${meal.id}`] ?? []),
			),
			...extra,
		];

		for (const limit of patientLimits) {
			if (limit.max === undefined) {
				continue;
			}

			// Only warn when this food actually contributes to the nutrient.
			// Otherwise adding something like water (0 phosphorus) would warn
			// about a limit other foods already pushed over.
			const amountInThisFood = getNutrientAmount(food, limit.nutrient);
			if (amountInThisFood === undefined || amountInThisFood <= 0) {
				continue;
			}

			const entries = limit.scope === "meal" ? mealEntries : allDayEntries;
			const { total, missingFoods } = sumNutrient(
				entries,
				detailsById,
				limit.nutrient,
			);

			// Foods with no value aren't counted, so the real total can only be
			// higher. If the partial total is already over, the limit is over.
			if (total <= limit.max) {
				continue;
			}

			const scopeText = limit.scope === "meal" ? "this meal" : "the day";
			const partialNote =
				missingFoods.length > 0
					? ` Some foods have no ${NUTRIENT_LABELS[limit.nutrient].toLowerCase()} data, so the real total may be higher.`
					: "";

			warnings.push({
				id: `limit-${limit.scope}-${limit.nutrient}`,
				title: `${NUTRIENT_LABELS[limit.nutrient]} would go over the limit`,
				detail: `${formatAmount(total)} ${limit.unit} for ${scopeText}, which is ${formatAmount(total - limit.max)} ${limit.unit} over the ${formatAmount(limit.max)} ${limit.unit} max set by ${limit.maxSetBy ?? "the patient's conditions"}.${partialNote}`,
			});
		}
	}

	return { warnings, isLoading: dayFoods.isLoading };
}

// The red warning box on its own, with no action buttons. Returns null
// when there is nothing to warn about.
export function FoodWarningsBanner({
	warnings,
	action = "add",
}: {
	warnings: FoodWarning[];
	action?: "add" | "increase";
}) {
	if (warnings.length === 0) {
		return null;
	}

	const actionDescription =
		action === "increase" ? "increasing the quantity" : "adding it";
	const actionText =
		action === "increase" ? "increase the quantity" : "add this food";

	return (
		<div
			role="alert"
			className="mt-6 rounded-xl border border-red-300 bg-red-50 p-4 text-red-900 sm:p-5"
		>
			<h2 className="font-semibold">
				{warnings.length === 1
					? `Warning: check the limits before ${actionDescription}`
					: `${warnings.length} warnings: check the limits before ${actionDescription}`}
			</h2>

			<ul className="mt-3 flex flex-col gap-3">
				{warnings.map((warning) => (
					<li key={warning.id}>
						<p className="text-sm font-medium">{warning.title}</p>
						<p className="text-sm">{warning.detail}</p>
					</li>
				))}
			</ul>

			<p className="mt-3 text-xs text-red-800">
				You decide what to do. You can still {actionText}.
			</p>
		</div>
	);
}

interface FoodWarningsProps {
	patientId: string;
	mealId: string;
	food: Food;
	isInMeal: boolean;
	renderActions?: (warnings: string[], isLoading: boolean) => ReactNode;
}

// Used by the Food Check page: the banner plus whatever actions the caller
// wants rendered underneath (shown even with no warnings, since Food Check
// still needs its own Add/Cancel buttons).
export function FoodWarnings({
	patientId,
	mealId,
	food,
	isInMeal,
	renderActions,
}: FoodWarningsProps) {
	const { warnings, isLoading } = useFoodWarnings({
		patientId,
		mealId,
		food,
		isInMeal,
	});

	const actions = renderActions?.(
		warnings.map(({ title, detail }) => `${title}: ${detail}`),
		isLoading,
	);

	if (warnings.length === 0) {
		return actions ?? null;
	}

	return (
		<>
			<FoodWarningsBanner warnings={warnings} />
			{actions}
		</>
	);
}
