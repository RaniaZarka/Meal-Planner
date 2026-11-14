import { useQueries } from "@tanstack/react-query";
import type { ReactNode } from "react";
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
	isInMeal: boolean;
	renderActions?: (warnings: string[], isLoading: boolean) => ReactNode;
}

type FoodWarning = {
	id: string;
	title: string;
	detail: string;
};

const formatAmount = (value: number) =>
	Number.isInteger(value) ? String(value) : value.toFixed(1);

export function FoodWarnings({
	patientId,
	mealId,
	food,
	isInMeal,
	renderActions,
}: FoodWarningsProps) {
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

	if (!patient) {
		return null;
	}

	const warnings: FoodWarning[] = [];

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

	const actions = renderActions?.(
		warnings.map(({ title, detail }) => `${title}: ${detail}`),
		dayFoods.isLoading,
	);

	if (warnings.length === 0) {
		return actions ?? null;
	}

	return (
		<>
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
			{actions}
		</>
	);
}
