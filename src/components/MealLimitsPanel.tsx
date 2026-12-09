import { useQuery } from "@tanstack/react-query";
import { LimitProgressBar } from "@/components/LimitProgressBar";
import { LimitStatusBadge } from "@/components/LimitStatusBadge";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { getFoodDetails } from "@/lib/api";
import { sumNutrient } from "@/lib/dayReview";
import { getPatientLimits } from "@/lib/patientLimits";
import { useMealStore } from "@/stores/mealStore";
import { usePatientStore } from "@/stores/patientStore";

interface MealLimitsPanelProps {
	patientId: string;
	mealId: string;
}

export function MealLimitsPanel({ patientId, mealId }: MealLimitsPanelProps) {
	const patient = usePatientStore((state) => state.getPatient(patientId));
	const mealFoods = useMealStore((state) => state.getFoods(patientId, mealId));

	const detailsQuery = useQuery({
		queryKey: [
			"mealLimitDetails",
			patientId,
			mealId,
			mealFoods.map((f) => f.id),
		],
		queryFn: () =>
			Promise.all(mealFoods.map((entry) => getFoodDetails(entry.fdcId))),
		enabled: mealFoods.length > 0,
	});

	if (!patient) {
		return null;
	}

	const mealLimits = getPatientLimits(patient).limits.filter(
		(limit) => limit.scope === "meal" && limit.max !== undefined,
	);

	if (mealLimits.length === 0) {
		return null;
	}

	const details = detailsQuery.data ?? [];
	const detailsById = new Map(
		details.map((food, index) => [mealFoods[index]?.fdcId, food]),
	);
	const stillLoading = mealFoods.length > 0 && detailsQuery.isPending;

	return (
		<div className="space-y-3 border-t border-border pt-3">
			<h3 className="font-semibold">Meal limits</h3>

			{stillLoading && <LoadingSpinner label="Updating nutrient totals..." />}

			{mealLimits.map((limit) => {
				// A food with no value is listed by name, never counted as zero
				const { total, missingFoods } = sumNutrient(
					mealFoods,
					detailsById,
					limit.nutrient,
				);
				const hasMissingData = missingFoods.length > 0;

				const max = limit.max as number;
				const percentage = max === 0 ? 0 : (total / max) * 100;

				const status = stillLoading
					? "incomplete"
					: percentage < 80
						? "safe"
						: percentage <= 100
							? "close"
							: "broken";

				return (
					<div key={limit.nutrient} className="space-y-1.5">
						<div className="flex items-center justify-between gap-2">
							<h4 className="text-sm font-medium capitalize">
								{limit.nutrient}
							</h4>
							<LimitStatusBadge
								status={status}
								percentage={status === "incomplete" ? null : percentage}
							/>
						</div>

						<p className="text-sm">
							{total.toFixed(0)} / {max} {limit.unit} per meal
						</p>

						{hasMissingData && !stillLoading && (
							<p className="text-xs text-muted-foreground">
								Some added foods have no {limit.nutrient} data
							</p>
						)}
						<LimitProgressBar
							percentage={status === "incomplete" ? null : percentage}
							status={status}
							label={`${limit.nutrient} meal limit`}
						/>

						<p className="text-xs text-muted-foreground">
							Limit set by: {limit.maxSetBy ?? "Dietary constraints"}
						</p>
					</div>
				);
			})}
		</div>
	);
}
