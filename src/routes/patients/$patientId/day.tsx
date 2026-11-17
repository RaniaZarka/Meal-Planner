import { createFileRoute, Link } from "@tanstack/react-router";
import { Breadcrumb } from "@/components/Breadcrumb";
import DayLimitsPanel from "@/components/DayLimitsPanel";
import { SignOffPlan } from "@/components/SignOffPlan";
import { getPatientLimits } from "@/lib/patientLimits";
import { getPatientFullName } from "@/lib/patientName";
import { useMealStore } from "@/stores/mealStore";
import { usePatientStore } from "@/stores/patientStore";

export const Route = createFileRoute("/patients/$patientId/day")({
	component: PatientDayPage,
});

type MealId = "breakfast" | "lunch" | "dinner";

function PatientDayPage() {
	const { patientId } = Route.useParams({});

	const patient = usePatientStore((state) =>
		state.patients.find((item) => item.id === patientId),
	);

	const foodsByMeal = useMealStore((state) => state.foodsByMeal);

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

	const patientLimits = getPatientLimits(patient);

	const mealLimits = patientLimits.limits.filter(
		(limit) => limit.scope === "meal",
	);

	const carbLimit = mealLimits.find(
		(limit) =>
			limit.nutrient.toLowerCase() === "carbs" ||
			limit.nutrient.toLowerCase() === "carbohydrates",
	);

	const meals = [
		{
			id: "breakfast" as MealId,
			name: "Breakfast",
			foods: foodsByMeal[`${patientId}:breakfast`] ?? [],
		},
		{
			id: "lunch" as MealId,
			name: "Lunch",
			foods: foodsByMeal[`${patientId}:lunch`] ?? [],
		},
		{
			id: "dinner" as MealId,
			name: "Dinner",
			foods: foodsByMeal[`${patientId}:dinner`] ?? [],
		},
	];

	const patientConditions =
		patient.conditions.length > 0
			? patient.conditions.join(", ")
			: "No medical conditions";

	const patientAllergies =
		patient.allergies.length > 0
			? `${patient.allergies.join(", ")} allergy`
			: "No known allergies";

	const totalFoodCount = meals.reduce(
		(total, meal) => total + meal.foods.length,
		0,
	);

	return (
		<div className="w-full">
			<Breadcrumb
				items={[
					{ label: "Patients", link: { to: "/" } },
					{
						label: "Patient Profile",
						link: { to: "/patients/$patientId", params: { patientId } },
					},
					{ label: "Patient Day" },
				]}
			/>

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

			{/* Main Layout */}
			<div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-5">
				{/* LEFT: Meal Cards */}
				<div className="space-y-4 lg:col-span-3">
					{meals.map((meal) => (
						<div
							key={meal.id}
							className="rounded-xl border border-border bg-card px-6 py-5 shadow-sm"
						>
							<div className="flex items-center justify-between gap-4">
								<div className="min-w-0">
									<h2 className="text-lg font-semibold text-foreground">
										{meal.name}
									</h2>

									<p className="mt-2 text-sm text-muted-foreground">
										{meal.foods.length === 0
											? "No foods yet"
											: `${meal.foods.length} ${
													meal.foods.length === 1 ? "food" : "foods"
												}`}
									</p>

									{meal.foods.length > 0 && (
										<ul className="mt-3 space-y-1 text-sm text-muted-foreground">
											{meal.foods.map((food) => (
												<li key={food.id}>
													{food.description} · {food.portions} portions
												</li>
											))}
										</ul>
									)}

									{carbLimit?.max !== undefined && (
										<p className="mt-2 text-sm text-muted-foreground">
											Carbohydrate limit: {carbLimit.max} {carbLimit.unit}
										</p>
									)}
								</div>

								<div className="flex flex-col items-end gap-3">
									<span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
										{meal.foods.length === 0 ? "Empty" : "Foods added"}
									</span>

									<Link
										to="/patients/$patientId/meals/$mealId"
										params={{
											patientId,
											mealId: meal.id,
										}}
										className="text-sm font-semibold text-primary hover:underline"
									>
										{meal.foods.length === 0 ? "Add food" : "Plan ›"}
									</Link>
								</div>
							</div>
						</div>
					))}
				</div>

				{/* RIGHT: Day Summary */}
				<div className="space-y-5 lg:col-span-2">
					<div className="rounded-xl border border-border bg-card p-5 shadow-sm">
						<h2 className="mb-3 text-lg font-semibold text-foreground">
							Day so far
						</h2>

						<p className="mb-4 text-sm text-muted-foreground">
							{totalFoodCount} {totalFoodCount === 1 ? "food" : "foods"} added
							today
						</p>

						<DayLimitsPanel patientId={patientId} />
					</div>

					{/* Information */}
					<p className="px-2 text-sm leading-6 text-muted-foreground">
						Carbohydrates are checked per meal where a limit is configured.
						Daily nutrient limits are displayed in the Day so far panel.
					</p>

					{/* Review Day */}
					<Link
						to="/patients/$patientId/review"
						params={{ patientId }}
						className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
					>
						Review the Day
					</Link>

					{/* Sign off */}
					<SignOffPlan patientId={patientId} />
				</div>
			</div>
		</div>
	);
}
