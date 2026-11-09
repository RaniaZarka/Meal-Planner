import { createFileRoute, Link } from "@tanstack/react-router";
import { getPatientLimits } from "@/lib/patientLimits";
import { getPatientFullName } from "@/lib/patientName";
import { usePatientStore } from "@/stores/patientStore";

export const Route = createFileRoute("/patients/$patientId/day")({
	component: PatientDayPage,
});

type MealId = "breakfast" | "lunch" | "dinner";

type Meal = {
	id: MealId;
	name: string;
};

const meals: Meal[] = [
	{ id: "breakfast", name: "Breakfast" },
	{ id: "lunch", name: "Lunch" },
	{ id: "dinner", name: "Dinner" },
];

function PatientDayPage() {
	const { patientId } = Route.useParams({});

	const patient = usePatientStore((state) =>
		state.patients.find((item) => item.id === patientId),
	);

	if (!patient) {
		return (
			<div className="w-full">
				<Link to="/" className="text-sm text-primary hover:underline">
					← Back to patients
				</Link>

				<div className="mt-5 rounded-xl border border-border bg-card p-8 shadow-sm">
					<h1 className="text-2xl font-bold text-foreground">
						Patient not found
					</h1>

					<p className="mt-3 text-muted-foreground">
						This patient does not exist or has been deleted.
					</p>
				</div>
			</div>
		);
	}

	// Get patient-specific nutrient limits.
	const patientLimits = getPatientLimits(patient);

	const dailyLimits = patientLimits.limits.filter(
		(limit) => limit.scope === "day",
	);

	const mealLimits = patientLimits.limits.filter(
		(limit) => limit.scope === "meal",
	);

	// Find carbohydrate limit per meal.
	const carbLimit = mealLimits.find(
		(limit) =>
			limit.nutrient.toLowerCase() === "carbs" ||
			limit.nutrient.toLowerCase() === "carbohydrates",
	);

	// Placeholder values until the Patient Day page
	// is connected to the meal store.
	const getMealSummary = (_mealId: MealId) => {
		return {
			foodCount: 0,
			carbs: 0,
			status: "empty" as const,
		};
	};

	const getDailyNutrient = (nutrientName: string) => {
		return dailyLimits.find(
			(limit) => limit.nutrient.toLowerCase() === nutrientName.toLowerCase(),
		);
	};

	const dailyNutrients = ["Potassium", "Phosphorus", "Protein"];

	const patientConditions =
		patient.conditions.length > 0
			? patient.conditions.join(", ")
			: "No medical conditions";

	const patientAllergies =
		patient.allergies.length > 0
			? `${patient.allergies.join(", ")} allergy`
			: "No known allergies";

	return (
		<div className="w-full">
			{/* Back Navigation */}
			<Link
				to="/patients/$patientId"
				params={{ patientId }}
				className="text-sm font-medium text-primary hover:underline"
			>
				← Back to Patient Profile
			</Link>

			{/* Page Header */}
			<div className="mt-5">
				<h1 className="text-3xl font-bold tracking-tight text-foreground">
					{getPatientFullName(patient)} · Today
				</h1>

				<p className="mt-2 text-sm text-muted-foreground">
					{patient.age !== undefined ? `${patient.age} years · ` : ""}
					{patient.weight} kg · {patientConditions} · {patientAllergies}
				</p>
			</div>

			{/* Main Layout: 60% / 40% */}
			<div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-5">
				{/* LEFT: Meal Cards */}
				<div className="space-y-4 lg:col-span-3">
					{meals.map((meal) => {
						const summary = getMealSummary(meal.id);

						return (
							<div
								key={meal.id}
								className="rounded-xl border border-border bg-card px-6 py-5 shadow-sm"
							>
								<div className="flex items-center justify-between gap-4">
									{/* Meal Information */}
									<div>
										<h2 className="text-lg font-semibold text-foreground">
											{meal.name}
										</h2>

										<p className="mt-2 text-sm text-muted-foreground">
											{summary.foodCount === 0
												? "No foods yet"
												: `${summary.foodCount} foods`}
											{" · "}
											Carbs {summary.carbs}
											{carbLimit?.max !== undefined
												? ` / ${carbLimit.max} ${carbLimit.unit}`
												: " g"}
										</p>
									</div>

									{/* Status and Plan Link */}
									<div className="flex flex-col items-end gap-3">
										<span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
											Empty
										</span>

										<Link
											to="/patients/$patientId/meals/$mealId"
											params={{
												patientId,
												mealId: meal.id,
											}}
											className="text-sm font-semibold text-primary hover:underline"
										>
											Plan ›
										</Link>
									</div>
								</div>
							</div>
						);
					})}
				</div>

				{/* RIGHT: Day Summary */}
				<div className="space-y-5 lg:col-span-2">
					<div className="rounded-xl border border-border bg-card p-6 shadow-sm">
						<h2 className="mb-5 text-lg font-semibold text-foreground">
							Day so far
						</h2>

						<div className="space-y-3">
							{dailyNutrients.map((nutrientName) => {
								const limit = getDailyNutrient(nutrientName);

								return (
									<div
										key={nutrientName}
										className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background px-4 py-3"
									>
										<div>
											<p className="text-sm font-medium text-foreground">
												{nutrientName}
											</p>

											<p className="mt-1 text-sm text-muted-foreground">
												{limit?.max !== undefined
													? `— / ${limit.max} ${limit.unit}`
													: "No daily maximum configured"}
											</p>
										</div>

										<span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
											Not tracked
										</span>
									</div>
								);
							})}

							{/* Fluid */}
							<div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background px-4 py-3">
								<div>
									<p className="text-sm font-medium text-foreground">Fluid</p>

									<p className="mt-1 text-sm text-muted-foreground">—</p>
								</div>

								<span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
									Not tracked
								</span>
							</div>
						</div>
					</div>

					{/* Information */}
					<p className="px-2 text-sm leading-6 text-muted-foreground">
						Carbs are checked per meal. Everything else is checked per day.
					</p>

					{/* Review Day */}
					<Link
						to="/patients/$patientId/review"
						params={{ patientId }}
						className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						Review the Day
					</Link>
				</div>
			</div>
		</div>
	);
}
