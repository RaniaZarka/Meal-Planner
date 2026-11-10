import { useEffect, useMemo, useRef, useState } from "react";
import { LimitProgressBar } from "@/components/LimitProgressBar";
import { LimitStatusBadge } from "@/components/LimitStatusBadge";
import { getFoodDetails } from "@/lib/api";
import {
	missingDataText,
	type NutrientTotal,
	sumNutrient,
} from "@/lib/dayReview";
import { findLimit, getPatientLimits } from "@/lib/patientLimits";
import { useMealStore } from "@/stores/mealStore";
import { usePatientStore } from "@/stores/patientStore";

interface DayLimitsPanelProps {
	patientId: string;
}

export default function DayLimitsPanel({ patientId }: DayLimitsPanelProps) {
	const patient = usePatientStore((state) =>
		state.patients.find((item) => item.id === patientId),
	);

	const foodsByMeal = useMealStore((state) => state.foodsByMeal);

	const emptyTotal: NutrientTotal = { total: 0, missingFoods: [] };
	const [nutrientTotals, setNutrientTotals] = useState({
		potassium: emptyTotal,
		phosphorus: emptyTotal,
		protein: emptyTotal,
	});

	const [loading, setLoading] = useState(false);
	const [loadFailed, setLoadFailed] = useState(false);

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
	/*
	const foodKey = allFoods
		.map((food) => `${food.id}:${food.portions ?? 1}`)
		.join("|");
        */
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
	useEffect(() => {
		let cancelled = false;

		async function calculateTotals() {
			setLoading(true);

			try {
				const details = await Promise.all(
					allFoods.map((food) => getFoodDetails(food.fdcId)),
				);
				if (cancelled) return;

				const detailsById = new Map(
					details.map((food, index) => [allFoods[index].fdcId, food]),
				);

				// A food with no value is listed by name, never counted as zero
				setNutrientTotals({
					potassium: sumNutrient(allFoods, detailsById, "potassium"),
					phosphorus: sumNutrient(allFoods, detailsById, "phosphorus"),
					protein: sumNutrient(allFoods, detailsById, "protein"),
				});
				setLoadFailed(false);
			} catch (error) {
				console.error("Could not calculate nutrient totals:", error);
				if (!cancelled) setLoadFailed(true);
			} finally {
				if (!cancelled) setLoading(false);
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

	const nutrients = [
		{
			key: "potassium" as const,
			label: "Potassium",
		},
		{
			key: "phosphorus" as const,
			label: "Phosphorus",
		},
		{
			key: "protein" as const,
			label: "Protein",
		},
	];

	return (
		<div className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-sm">
			<h2 className="text-2xl font-bold text-foreground">Day limits</h2>

			{loading && (
				<p className="text-sm text-muted-foreground">
					Updating nutrient totals...
				</p>
			)}

			{nutrients.map(({ key, label }) => {
				const limit = findLimit(patientLimits.limits, key, "day");

				if (!limit?.max) return null;

				const { total, missingFoods } = nutrientTotals[key];
				const hasMissingData = loadFailed || missingFoods.length > 0;
				const percentage = (total / limit.max) * 100;

				const status = hasMissingData
					? "incomplete"
					: percentage < 80
						? "safe"
						: percentage <= 100
							? "close"
							: "broken";

				return (
					<div key={key} className="space-y-2">
						<div className="flex items-center justify-between gap-2">
							<h3 className="font-medium">{label}</h3>

							<LimitStatusBadge
								status={status}
								percentage={hasMissingData ? null : percentage}
							/>
						</div>

						<p className="text-sm">
							{hasMissingData
								? missingDataText(missingFoods)
								: `${total.toFixed(1)} ${limit.unit} of ${limit.max} ${limit.unit} max`}
						</p>

						<LimitProgressBar
							percentage={hasMissingData ? null : percentage}
							status={status}
							label={`${label} daily limit`}
						/>

						<p className="text-xs text-muted-foreground">
							Limit set by: {limit.maxSetBy ?? "Dietary constraints"}
						</p>
					</div>
				);
			})}

			<div className="space-y-1 border-t pt-3">
				<h3 className="font-medium">Fluid</h3>
				<LimitStatusBadge status="not-tracked" />
			</div>

			<div className="rounded-lg bg-muted p-3">
				<h3 className="text-sm font-semibold">Last change</h3>
				<p className="mt-1 text-sm text-muted-foreground">{lastChange}</p>
			</div>
		</div>
	);
}
