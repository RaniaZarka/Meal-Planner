import { useEffect, useMemo, useRef, useState } from "react";
import { LimitProgressBar } from "@/components/LimitProgressBar";
import { LimitStatusBadge } from "@/components/LimitStatusBadge";
import { getFoodDetails } from "@/lib/api";
import { evaluateDayLimit } from "@/lib/limitStatus";
import { findLimit, getPatientLimits } from "@/lib/patientLimits";
import { useDayStatusStore } from "@/stores/dayStatusStore";
import { useMealStore } from "@/stores/mealStore";
import { usePatientStore } from "@/stores/patientStore";

interface DayLimitsPanelProps {
	patientId: string;
}

const NUTRIENTS = [
	{ key: "energy", label: "Calories", id: 2047, unit: "kcal" },
	{ key: "protein", label: "Protein", id: 1003, unit: "g" },
	{ key: "carbs", label: "Carbohydrates", id: 1005, unit: "g" },
	{ key: "fat", label: "Total fat", id: 1004, unit: "g" },
	{ key: "saturatedFat", label: "Saturated fat", id: 1258, unit: "g" },
	{ key: "fiber", label: "Fibre", id: 1079, unit: "g" },
	{ key: "sugar", label: "Sugar", id: 2000, unit: "g" },
	{ key: "sodium", label: "Sodium", id: 1093, unit: "mg" },
	{ key: "potassium", label: "Potassium", id: 1092, unit: "mg" },
	{ key: "phosphorus", label: "Phosphorus", id: 1091, unit: "mg" },
	{ key: "calcium", label: "Calcium", id: 1087, unit: "mg" },
	{ key: "magnesium", label: "Magnesium", id: 1090, unit: "mg" },
	// USDA "Water" is in grams. 1 g of water = 1 ml.
	{ key: "fluid", label: "Fluid (water)", id: 1051, unit: "ml" },
] as const;

type NutrientKey = (typeof NUTRIENTS)[number]["key"];
type NutrientTotals = Record<NutrientKey, number>;

const EMPTY_TOTALS = Object.fromEntries(
	NUTRIENTS.map((nutrient) => [nutrient.key, 0]),
) as NutrientTotals;

export default function DayLimitsPanel({ patientId }: DayLimitsPanelProps) {
	const patient = usePatientStore((state) =>
		state.patients.find((item) => item.id === patientId),
	);

	const foodsByMeal = useMealStore((state) => state.foodsByMeal);

	const dayFinished = useDayStatusStore(
		(state) => state.finishedDays[patientId] ?? false,
	);

	const [nutrientTotals, setNutrientTotals] =
		useState<NutrientTotals>(EMPTY_TOTALS);

	const [loading, setLoading] = useState(false);

	const [missingNutrients, setMissingNutrients] = useState<
		Record<NutrientKey, boolean>
	>(
		Object.fromEntries(
			NUTRIENTS.map((nutrient) => [nutrient.key, false]),
		) as Record<NutrientKey, boolean>,
	);

	const allFoods = useMemo(() => {
		const breakfast = foodsByMeal[`${patientId}:breakfast`] ?? [];
		const lunch = foodsByMeal[`${patientId}:lunch`] ?? [];
		const dinner = foodsByMeal[`${patientId}:dinner`] ?? [];

		return [...breakfast, ...lunch, ...dinner];
	}, [foodsByMeal, patientId]);

	const [lastChange, setLastChange] = useState("No recent food changes.");

	const previousFoods = useRef(
		allFoods.map((food) => ({
			id: food.id,
			description: food.description,
			portions: food.portions ?? 1,
		})),
	);

	// Track changes to foods and portions.
	useEffect(() => {
		const currentFoods = allFoods.map((food) => ({
			id: food.id,
			description: food.description,
			portions: food.portions ?? 1,
		}));

		const previous = previousFoods.current;

		const added = currentFoods.find(
			(food) => !previous.some((old) => old.id === food.id),
		);

		const removed = previous.find(
			(food) => !currentFoods.some((current) => current.id === food.id),
		);

		const changed = currentFoods.find((food) => {
			const old = previous.find((item) => item.id === food.id);

			return old && old.portions !== food.portions;
		});

		if (added) {
			setLastChange(
				`${added.description} added (${added.portions} portion(s)).`,
			);
		} else if (removed) {
			setLastChange(`${removed.description} removed.`);
		} else if (changed) {
			const old = previous.find((item) => item.id === changed.id);

			setLastChange(
				`${changed.description}: portions changed from ${old?.portions} to ${changed.portions}.`,
			);
		}

		previousFoods.current = currentFoods;
	}, [allFoods]);

	// Calculate daily nutrient totals.
	useEffect(() => {
		let cancelled = false;

		async function calculateTotals() {
			setLoading(true);

			try {
				const details = await Promise.all(
					allFoods.map((food) => getFoodDetails(food.fdcId)),
				);

				if (cancelled) return;

				const totals = { ...EMPTY_TOTALS };

				const missingByNutrient = Object.fromEntries(
					NUTRIENTS.map((nutrient) => [nutrient.key, false]),
				) as Record<NutrientKey, boolean>;

				details.forEach((food, index) => {
					const portions = allFoods[index].portions ?? 1;
					const nutrients = food.foodNutrients ?? [];

					console.log(
						"USDA nutrients:",
						food.description,
						nutrients.map((item) => ({
							id: item.nutrient?.id,
							name: item.nutrient?.name,
							amount: item.amount,
							unit: item.nutrient?.unitName,
						})),
					);

					for (const nutrient of NUTRIENTS) {
						const amount = nutrients.find(
							(item) => item.nutrient?.id === nutrient.id,
						)?.amount;

						if (amount === undefined) {
							missingByNutrient[nutrient.key] = true;
						} else {
							totals[nutrient.key] += amount * portions;
						}
					}
				});

				setNutrientTotals(totals);
				setMissingNutrients(missingByNutrient);
			} catch (error) {
				console.error("Could not calculate nutrient totals:", error);

				if (!cancelled) {
					setMissingNutrients(
						Object.fromEntries(
							NUTRIENTS.map((nutrient) => [nutrient.key, true]),
						) as Record<NutrientKey, boolean>,
					);
				}
			} finally {
				if (!cancelled) {
					setLoading(false);
				}
			}
		}

		calculateTotals();

		return () => {
			cancelled = true;
		};
	}, [allFoods]);

	if (!patient) {
		return <p>Patient not found.</p>;
	}

	const patientLimits = getPatientLimits(patient);

	// Display only nutrients with configured daily limits.
	const dailyNutrients = NUTRIENTS.filter((nutrient) => {
		const limit = findLimit(
			patientLimits.limits,
			nutrient.key as Parameters<typeof findLimit>[1],
			"day",
		);

		const hasLimit = limit?.max !== undefined || limit?.min !== undefined;

		const hasData = !missingNutrients[nutrient.key];

		return hasLimit && hasData;
	});

	return (
		<div className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-sm">
			<h2 className="text-lg font-semibold">Day limits</h2>

			{loading && (
				<p className="text-sm text-muted-foreground">
					Updating nutrient totals...
				</p>
			)}

			{dailyNutrients.length === 0 && (
				<p className="text-sm text-muted-foreground">
					No daily nutrient limits configured for this patient.
				</p>
			)}

			{dailyNutrients.map((nutrient) => {
				const limit = findLimit(
					patientLimits.limits,
					nutrient.key as Parameters<typeof findLimit>[1],
					"day",
				);

				const total = nutrientTotals[nutrient.key];
				const isMissing = missingNutrients[nutrient.key];

				const hasLimit = limit?.max !== undefined || limit?.min !== undefined;

				const result = hasLimit
					? evaluateDayLimit({
							total: isMissing ? null : total,
							min: limit?.min,
							max: limit?.max,
							dayFinished,
						})
					: null;

				const percentage = result?.percentage ?? null;
				const status = result?.status ?? "not-tracked";
				const stillNeeded = result?.stillNeeded ?? 0;

				return (
					<div key={nutrient.key} className="space-y-2">
						<div className="flex items-center justify-between gap-2">
							<h3 className="font-medium">{nutrient.label}</h3>

							{hasLimit && (
								<LimitStatusBadge status={status} percentage={percentage} />
							)}
						</div>

						<p className="text-sm">
							{isMissing ? (
								<span className="text-muted-foreground">Data unavailable</span>
							) : (
								<>
									{total.toFixed(1)} {nutrient.unit}
									{limit?.min !== undefined && limit?.max !== undefined
										? ` / ${limit.min}–${limit.max} ${limit.unit}`
										: limit?.max !== undefined
											? ` / ${limit.max} ${limit.unit} max`
											: limit?.min !== undefined
												? ` / ${limit.min} ${limit.unit} min`
												: " consumed"}
								</>
							)}
						</p>

						{!isMissing && stillNeeded > 0 && (
							<p className="text-sm font-medium text-sky-800 dark:text-sky-200">
								{stillNeeded.toFixed(1)} {limit?.unit} still needed
							</p>
						)}

						{hasLimit && (
							<LimitProgressBar
								percentage={percentage}
								status={status}
								label={`${nutrient.label} daily limit`}
							/>
						)}

						{hasLimit && (
							<p className="text-xs text-muted-foreground">
								Limit set by:{" "}
								{limit?.maxSetBy ?? limit?.minSetBy ?? "Dietary constraints"}
							</p>
						)}
					</div>
				);
			})}

			<div className="rounded-lg bg-muted p-3">
				<h3 className="text-sm font-semibold">Last change</h3>

				<p className="mt-1 text-sm text-muted-foreground">{lastChange}</p>
			</div>
		</div>
	);
}
