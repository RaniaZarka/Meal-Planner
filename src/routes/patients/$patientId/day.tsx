import { createFileRoute, Link } from "@tanstack/react-router";
import { FileDown, Printer } from "lucide-react";
import { z } from "zod";
import { Breadcrumb } from "@/components/Breadcrumb";
import { DayReview } from "@/components/DayReview";
import { PatientBar } from "@/components/PatientBar";
import { Button } from "@/components/ui/button";
import { getPatientLimits } from "@/lib/patientLimits";
import { getPatientFullName } from "@/lib/patientName";
import { useMealStore } from "@/stores/mealStore";
import { usePatientStore } from "@/stores/patientStore";

const mealIdSchema = z.enum(["breakfast", "lunch", "dinner"]);
type MealId = z.infer<typeof mealIdSchema>;

// "?fromMeal=lunch" is set when the user came from the meal planner,
// so the breadcrumb can show "Plan Meals" and link back to that meal.
// Any other value is ignored instead of showing an error page.
const daySearchSchema = z.object({
	fromMeal: mealIdSchema.optional().catch(undefined),
});

export const Route = createFileRoute("/patients/$patientId/day")({
	component: PatientDayPage,
	validateSearch: daySearchSchema,
});

// Link from a meal card to that meal in the meal planner
function MealLink({
	patientId,
	mealId,
	children,
}: {
	patientId: string;
	mealId: MealId;
	children: React.ReactNode;
}) {
	return (
		<Link
			to="/patients/$patientId/meals/$mealId"
			params={{ patientId, mealId }}
			className="shrink-0 text-sm font-semibold text-primary hover:underline"
		>
			{children}
		</Link>
	);
}

function PatientDayPage() {
	const { patientId } = Route.useParams({});
	const { fromMeal } = Route.useSearch();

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
	const handlePrint = () => {
		const previousTitle = document.title;
		document.title = `${getPatientFullName(patient)} - Patient Day`;
		try {
			window.print();
		} finally {
			document.title = previousTitle;
		}
	};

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

	return (
		<div className="patient-day-page w-full">
			<div className="print:hidden">
				<Breadcrumb
					items={[
						{ label: "Home page", link: { to: "/" } },
						{
							label: "Patient Profile",
							link: { to: "/patients/$patientId", params: { patientId } },
						},
						// Only when the user came here from the meal planner
						...(fromMeal
							? [
									{
										label: "Plan Meals",
										link: {
											to: "/patients/$patientId/meals/$mealId" as const,
											params: { patientId, mealId: fromMeal },
										},
									},
								]
							: []),
						{ label: "Patient Day" },
					]}
				/>
			</div>

			{/* Same patient bar as the meal planner */}
			<div className="mt-4">
				<PatientBar patient={patient} />
			</div>

			{/* Main Layout */}
			<div className="patient-day-layout mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
				{/* LEFT: Meal Cards */}
				<div className="patient-day-meals space-y-4">
					{meals.map((meal) => (
						<div
							key={meal.id}
							className="patient-day-meal-card rounded-xl border border-border bg-card px-6 py-5 shadow-sm"
						>
							<div className="flex items-start justify-between gap-4">
								<h2 className="text-lg font-semibold text-foreground">
									{meal.name}
								</h2>

								{meal.foods.length === 0 && (
									<span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
										Empty
									</span>
								)}
							</div>

							{/* Empty meal: "Add food" on the right of "0 foods" */}
							<div className="mt-2 flex items-baseline justify-between gap-4">
								<p className="text-sm text-muted-foreground">
									{meal.foods.length}{" "}
									{meal.foods.length === 1 ? "food" : "foods"}
								</p>
								{meal.foods.length === 0 && (
									<MealLink patientId={patientId} mealId={meal.id}>
										Add food
									</MealLink>
								)}
							</div>

							{meal.foods.length > 0 && (
								<ul className="mt-3 space-y-1 text-sm text-muted-foreground">
									{meal.foods.map((food, index) => (
										<li
											key={food.id}
											className="flex items-baseline justify-between gap-4"
										>
											<span className="min-w-0">
												{food.description} · {food.portions}{" "}
												{food.portions === 1 ? "portion" : "portions"}
											</span>

											{/* "Edit" on the right, on the same line as the last food */}
											{index === meal.foods.length - 1 && (
												<MealLink patientId={patientId} mealId={meal.id}>
													Edit
												</MealLink>
											)}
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
					))}

					<div className="flex flex-wrap gap-3 pt-2 print:hidden">
						<Button size="lg" variant="outline" onClick={handlePrint}>
							<Printer aria-hidden="true" />
							Print
						</Button>
						<Button size="lg" onClick={handlePrint}>
							<FileDown aria-hidden="true" />
							Save as PDF
						</Button>
					</div>
				</div>

				{/* RIGHT: Day review */}
				<div className="patient-day-review space-y-4">
					<h2 className="text-lg font-semibold text-foreground">Day review</h2>
					<DayReview patient={patient} />
				</div>
			</div>
		</div>
	);
}
