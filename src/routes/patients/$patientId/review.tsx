import { useQueries } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { LimitStatusBadge } from "@/components/LimitStatusBadge";
import { Button } from "@/components/ui/button";
import { type Food, getFoodDetails } from "@/lib/api";
import {
	buildReviewRows,
	MEALS,
	type ReviewFoodEntry,
	type ReviewRow,
} from "@/lib/dayReview";
import { getPatientLimits } from "@/lib/patientLimits";
import { getPatientFullName } from "@/lib/patientName";
import { useMealStore } from "@/stores/mealStore";
import { usePatientStore } from "@/stores/patientStore";
import { useSignOffStore } from "@/stores/signOffStore";

export const Route = createFileRoute("/patients/$patientId/review")({
	component: DayReviewPage,
});

const formatAmount = (value: number) =>
	Number.isInteger(value) ? String(value) : value.toFixed(1);

const formatLimit = ({ limit }: ReviewRow) => {
	const { min, max, unit } = limit;
	if (min !== undefined && max !== undefined) {
		return `${formatAmount(min)}–${formatAmount(max)} ${unit}`;
	}
	if (max !== undefined) return `max ${formatAmount(max)} ${unit}`;
	if (min !== undefined) return `min ${formatAmount(min)} ${unit}`;
	return "—";
};

const formatDate = (isoDate: string) =>
	new Date(isoDate).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric",
	});

function DayReviewPage() {
	const { patientId } = Route.useParams();

	const patient = usePatientStore((state) =>
		state.patients.find((item) => item.id === patientId),
	);
	const foodsByMeal = useMealStore((state) => state.foodsByMeal);
	const lastSignOff = useSignOffStore((state) => state.signOffs[patientId]);
	const signOff = useSignOffStore((state) => state.signOff);

	// This patient's foods, keyed by meal id ("breakfast", "lunch", "dinner")
	const patientFoods = useMemo(() => {
		const result: Record<string, ReviewFoodEntry[]> = {};
		for (const meal of MEALS) {
			result[meal.id] = foodsByMeal[`${patientId}:${meal.id}`] ?? [];
		}
		return result;
	}, [foodsByMeal, patientId]);

	const fdcIds = useMemo(
		() => [
			...new Set(
				Object.values(patientFoods)
					.flat()
					.map((entry) => entry.fdcId),
			),
		],
		[patientFoods],
	);

	const foodDetails = useQueries({
		queries: fdcIds.map((fdcId) => ({
			queryKey: ["foodDetails", fdcId],
			queryFn: () => getFoodDetails(fdcId),
			staleTime: Number.POSITIVE_INFINITY,
		})),
		combine: (results) => ({
			foods: results
				.map((result) => result.data)
				.filter((food): food is Food => food !== undefined),
			isLoading: results.some((result) => result.isPending),
			hasError: results.some((result) => result.isError),
		}),
	});

	if (!patient) {
		return (
			<div className="w-full space-y-6">
				<h1 className="text-2xl font-bold">Patient not found</h1>
				<Link to="/" className="mt-4 inline-block text-sm hover:underline">
					← Back to patients
				</Link>
			</div>
		);
	}

	const detailsById = new Map(
		foodDetails.foods.map((food) => [food.fdcId, food]),
	);
	const rows = buildReviewRows(patient, patientFoods, detailsById);
	const { unrecognisedConditions } = getPatientLimits(patient);

	// Which foods and portions are in the plan right now
	const planSnapshot = JSON.stringify(
		MEALS.map((meal) =>
			patientFoods[meal.id].map((entry) => [entry.fdcId, entry.portions]),
		),
	);
	const isSignedOff = lastSignOff?.planSnapshot === planSnapshot;
	const hasChangedSinceSignOff = lastSignOff !== undefined && !isSignedOff;

	const canSignOff =
		fdcIds.length > 0 && !foodDetails.isLoading && !foodDetails.hasError;

	return (
		<div className="w-full space-y-6">
			<Link
				to="/patients/$patientId"
				params={{ patientId }}
				className="text-sm font-medium text-primary hover:underline"
			>
				← Back to patient day
			</Link>
			<div>
				<h1 className="text-3xl font-bold tracking-tight text-foreground">
					Day review
				</h1>
				<p className="mt-2 text-base text-muted-foreground">
					{getPatientFullName(patient)} · where every limit ended up today
				</p>
			</div>
			{foodDetails.isLoading && (
				<p className="mt-6 text-sm text-muted-foreground">
					Loading food data...
				</p>
			)}
			{foodDetails.hasError && (
				<p className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
					Some food data could not be loaded. Try reloading the page.
				</p>
			)}
			{unrecognisedConditions.length > 0 && (
				<p className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
					No limits found for: {unrecognisedConditions.join(", ")}. Check these
					conditions on the patient page.
				</p>
			)}
			{fdcIds.length === 0 && (
				<p className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
					No foods have been added to any meal yet.
				</p>
			)}
			{/* Limits table */}
			<div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
				<table className="w-full text-left text-sm"></table>
				<thead className="border-b border-border bg-muted/70 text-muted-foreground">
					<tr>
						<th className="px-4 py-3 font-semibold">Limit</th>
						<th className="px-4 py-3 font-semibold">Total</th>
						<th className="px-4 py-3 font-semibold">Allowed</th>
						<th className="px-4 py-3 font-semibold">Status</th>
					</tr>
				</thead>
				<tbody>
					{rows.map((row) => (
						<tr
							key={row.key}
							className="border-b border-border/70 last:border-b-0 hover:bg-muted/30"
						>
							<td className="px-4 py-3">
								<p className="font-medium">{row.label}</p>
								<p className="text-xs text-muted-foreground">
									{row.scope === "meal" ? "Per meal" : "Per day"}
									{" · "}
									{row.limit.maxSetBy ?? row.limit.minSetBy}
								</p>
							</td>
							<td className="px-4 py-3">
								{row.total === null
									? "—"
									: `${formatAmount(row.total)} ${row.limit.unit}`}
								{row.missingFoods.length > 0 && (
									<p className="text-xs text-muted-foreground">
										No value for {[...new Set(row.missingFoods)].join(", ")}
									</p>
								)}
								{row.isBelowMinimum && (
									<p className="text-xs text-muted-foreground">
										Below the minimum
									</p>
								)}
							</td>
							<td className="px-4 py-3">{formatLimit(row)}</td>
							<td className="px-4 py-3">
								<LimitStatusBadge
									status={row.status}
									percentage={row.percentage}
								/>
							</td>
						</tr>
					))}
				</tbody>
			</div>
			{rows.some(
				(row) =>
					row.isBelowMinimum ||
					row.missingFoods.length > 0 ||
					(row.total !== null &&
						row.limit.max !== undefined &&
						row.total > row.limit.max),
			) && (
				<section className="mt-4 rounded-xl border border-border bg-card p-4">
					<h2 className="font-semibold">Needs attention</h2>

					<ul className="mt-2 list-disc pl-5 text-sm">
						{rows.map((row) => {
							const { total, limit } = row;

							if (row.missingFoods.length > 0) {
								const foods = [...new Set(row.missingFoods)].join(", ");

								return (
									<li key={row.key}>
										{row.label}: No value for {foods}.
									</li>
								);
							}

							if (
								total !== null &&
								limit.max !== undefined &&
								total > limit.max
							) {
								return (
									<li key={row.key}>
										{row.label}: {formatAmount(total - limit.max)} {limit.unit}{" "}
										over the limit.
									</li>
								);
							}

							if (row.isBelowMinimum) {
								return <li key={row.key}>{row.label} is below the minimum.</li>;
							}

							return null;
						})}
					</ul>
				</section>
			)}
			{/* Sign oFfY */}
			<div>
				{isSignedOff ? (
					<div className="rounded-xl border border-border bg-card p-6 shadow-sm">
						<p className="font-semibold">Plan signed off by you</p>
						<p className="mt-1 text-sm text-muted-foreground">
							{formatDate(lastSignOff.signedAt)}
						</p>
					</div>
				) : (
					<>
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
							Sign off plan
						</Button>
					</>
				)}
			</div>
			;
		</div>
	);
}
