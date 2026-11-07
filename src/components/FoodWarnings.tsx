import { useQueries } from "@tanstack/react-query";
import { checkFoodAllergies } from "@/lib/allergyCheck";
import { type Food, getFoodDetails } from "@/lib/api";
import {
	MEALS,
	NUTRIENT_LABELS,
	type ReviewFoodEntry,
	sumNutrient,
} from "@/lib/dayReview";
import { getPatientLimits } from "@/lib/patientLimits";
import { getPatientFullName } from "@/lib/patientName";
import { useMealStore } from "@/stores/mealStore";
import { usePatientStore } from "@/stores/patientStore";

interface FoodWarningsProps {
	patientId: string;
	mealId: string;
	food: Food;
	// True when this food is already in the meal (so it must not be counted twice)
	isInMeal: boolean;
}

type FoodWarning = {
	id: string;
	title: string;
	detail: string;
};

const formatAmount = (value: number) =>
	Number.isInteger(value) ? String(value) : value.toFixed(1);

// Task 21: red warning at the top of the food check page. It says what caused
// it: which nutrient, which condition, or which allergy word.
export function FoodWarnings({
	patientId,
	mealId,
	food,
	isInMeal,
}: FoodWarningsProps) {
	const patient = usePatientStore((state) => state.getPatient(patientId));
	const foodsByMeal = useMealStore((state) => state.foodsByMeal);

	// Every food already in this patient's day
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

	if (!patient) {
		return null;
	}

	const warnings: FoodWarning[] = [];

	// 1. Allergies: which allergy and which word matched
	for (const flag of checkFoodAllergies(food, patient.allergies)) {
		warnings.push({
			id: `allergy-${flag.key}`,
			title: `Allergy: ${flag.label}`,
			detail: `The food name or ingredients contain "${flag.matchedTerm}", and ${getPatientFullName(patient)} has a ${flag.label.toLowerCase()} allergy.`,
		});
	}

	// 2. Limits: carbs are checked for this meal, the rest for the whole day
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
		const extra = isInMeal ? [] : [thisFood];

		const mealEntries = [
			...(foodsByMeal[`${patientId}:${mealId}`] ?? []),
			...extra,
		];
		const allDayEntries = [...dayEntries, ...extra];

		for (const limit of getPatientLimits(patient).limits) {
			if (limit.nutrient === "fluid" || limit.max === undefined) {
				continue;
			}

			const entries = limit.scope === "meal" ? mealEntries : allDayEntries;
			const { total, missingFoods } = sumNutrient(
				entries,
				detailsById,
				limit.nutrient,
			);

			// A missing value is never counted as 0. Showing it is Task 20.
			if (missingFoods.length > 0 || total <= limit.max) {
				continue;
			}

			const scopeText = limit.scope === "meal" ? "this meal" : "the day";

			warnings.push({
				id: `limit-${limit.scope}-${limit.nutrient}`,
				title: `${NUTRIENT_LABELS[limit.nutrient]} would go over the limit`,
				detail: `${formatAmount(total)} ${limit.unit} for ${scopeText}, which is ${formatAmount(total - limit.max)} ${limit.unit} over the ${formatAmount(limit.max)} ${limit.unit} max set by ${limit.maxSetBy ?? "the patient's conditions"}.`,
			});
		}
	}

	if (warnings.length === 0) {
		return null;
	}

	return (
		<div
			role="alert"
			className="mt-6 rounded-xl border border-red-300 bg-red-50 p-4 text-red-900 sm:p-5"
		>
			<h2 className="font-semibold">
				{warnings.length === 1
					? "Warning: check this food before adding it"
					: `${warnings.length} warnings: check this food before adding it`}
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
				You decide what to do. You can still add this food.
			</p>
		</div>
	);
}
