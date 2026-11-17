import { useQueries } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { LimitStatusBadge } from "@/components/LimitStatusBadge";
import { SignOffPlan } from "@/components/SignOffPlan";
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

function DayReviewPage() {
	const { patientId } = Route.useParams();

	const patient = usePatientStore((state) =>
		state.patients.find((item) => item.id === patientId),
	);
	const foodsByMeal = useMealStore((state) => state.foodsByMeal);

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

	return (
		<div className="w-full space-y-6">
			<Breadcrumb
				items={[
					{ label: "Patients", link: { to: "/" } },
					{
						label: "Patient Profile",
						link: { to: "/patients/$patientId", params: { patientId } },
					},
					{
						label: "Patient Day",
						link: { to: "/patients/$patientId/day", params: { patientId } },
					},
					{ label: "Day Review" },
				]}
			/>

			<div>
				<h1 className="text-3xl font-bold tracking-tight text-foreground">
					Day review
				</h1>
				<p className="mt-2 text-sm text-muted-foreground">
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
				<table className="w-full text-left text-sm">
					<thead className="border-b border-border bg-muted/70 text-muted-foreground">
						<tr>
							<th className="px-4 py-3 font-medium">Limit</th>
							<th className="px-4 py-3 font-medium">Total</th>
							<th className="px-4 py-3 font-medium">Allowed</th>
							<th className="px-4 py-3 font-medium">Status</th>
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
				</table>
			</div>

			{/* Sign off */}
			<SignOffPlan patientId={patientId} />
		</div>
	);
}
