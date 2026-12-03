import { useQueries } from "@tanstack/react-query";
import { useMemo } from "react";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { getFoodDetails } from "@/lib/api";
import { MEALS } from "@/lib/dayReview";
import { useMealStore } from "@/stores/mealStore";
import { useSignOffStore } from "@/stores/signOffStore";

interface SignOffPlanProps {
	patientId: string;
}

const formatDate = (isoDate: string) =>
	new Date(isoDate).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric",
	});

// "Sign off plan" button, used on the day review and patient day pages
export function SignOffPlan({ patientId }: SignOffPlanProps) {
	const foodsByMeal = useMealStore((state) => state.foodsByMeal);
	const lastSignOff = useSignOffStore((state) => state.signOffs[patientId]);
	const signOff = useSignOffStore((state) => state.signOff);

	const mealEntries = useMemo(
		() => MEALS.map((meal) => foodsByMeal[`${patientId}:${meal.id}`] ?? []),
		[foodsByMeal, patientId],
	);

	const fdcIds = useMemo(
		() => [...new Set(mealEntries.flat().map((entry) => entry.fdcId))],
		[mealEntries],
	);

	// Same query key as the review page, so the data is shared from the cache
	const foodDetails = useQueries({
		queries: fdcIds.map((fdcId) => ({
			queryKey: ["foodDetails", fdcId],
			queryFn: () => getFoodDetails(fdcId),
			staleTime: Number.POSITIVE_INFINITY,
		})),
		combine: (results) => ({
			isLoading: results.some((result) => result.isPending),
			hasError: results.some((result) => result.isError),
		}),
	});

	// Which foods and portions are in the plan right now
	const planSnapshot = JSON.stringify(
		mealEntries.map((entries) =>
			entries.map((entry) => [entry.fdcId, entry.portions]),
		),
	);
	const isSignedOff = lastSignOff?.planSnapshot === planSnapshot;
	const hasChangedSinceSignOff = lastSignOff !== undefined && !isSignedOff;

	const canSignOff =
		fdcIds.length > 0 && !foodDetails.isLoading && !foodDetails.hasError;

	if (isSignedOff) {
		return (
			<div className="rounded-xl border border-border bg-card p-6 shadow-sm">
				<p className="font-semibold">Plan signed off by you</p>
				<p className="mt-1 text-sm text-muted-foreground">
					{formatDate(lastSignOff.signedAt)}
				</p>
			</div>
		);
	}

	return (
		<div>
			{hasChangedSinceSignOff && (
				<p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100">
					The plan changed after you signed it off on{" "}
					{formatDate(lastSignOff.signedAt)}. Sign it off again.
				</p>
			)}
			<Button
				size="lg"
				disabled={!canSignOff}
				onClick={() => signOff(patientId, planSnapshot)}
			>
				{foodDetails.isLoading ? (
					<LoadingSpinner
						label="Loading plan data..."
						className="text-primary-foreground"
					/>
				) : (
					"Sign off plan"
				)}
			</Button>
		</div>
	);
}
