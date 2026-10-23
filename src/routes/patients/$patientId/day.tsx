import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import { dietaryConstraints } from "../../../lib/constraints";
import { usePatientStore } from "../../../stores/patientStore";

type Meal = {
	id: string;
	name: string;
	foods: { name: string; carbs: number }[];
};

const meals: Meal[] = [
	{ id: "breakfast", name: "Breakfast", foods: [] },
	{ id: "lunch", name: "Lunch", foods: [] },
	{ id: "dinner", name: "Dinner", foods: [] },
];

export const Route = createFileRoute("/patients/$patientId/day")({
	component: PatientDayPage,
});

function PatientDayPage() {
	const { patientId } = Route.useParams();
	const patient = usePatientStore((state) =>
		state.patients.find((item) => item.id === patientId),
	);

	if (!patient) {
		return (
			<div className="mx-auto max-w-3xl py-12 text-center">
				<h1 className="text-2xl font-semibold text-gray-900">
					Patient not found
				</h1>
				<p className="mt-2 text-sm text-gray-500">
					This patient may have been deleted.
				</p>
				<Link
					to="/"
					className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-950"
				>
					<ArrowLeft size={16} />
					Back to patients
				</Link>
			</div>
		);
	}

	const hasDiabetes = patient.conditions.includes("Type 2 diabetes");
	const carbsPerMealLimit = hasDiabetes
		? dietaryConstraints.conditions.type_2_diabetes.constraints.carbs_g_per_meal
				.max
		: null;
	const dailyCarbsLimit = hasDiabetes
		? dietaryConstraints.conditions.type_2_diabetes.constraints.carbs_g_per_day
				.max
		: null;
	const getMealCarbs = (meal: Meal) =>
		meal.foods.reduce((total, food) => total + food.carbs, 0);
	const totalFoodCount = meals.reduce(
		(total, meal) => total + meal.foods.length,
		0,
	);
	const totalCarbs = meals.reduce(
		(total, meal) => total + getMealCarbs(meal),
		0,
	);

	return (
		<div className="mx-auto w-full max-w-5xl py-4 sm:py-8">
			<Link
				to="/patients/$patientId"
				params={{ patientId }}
				className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-950"
			>
				<ArrowLeft size={16} />
				{patient.name}
			</Link>

			<header className="mt-6">
				<p className="text-sm font-medium text-gray-500">Meal plan</p>
				<h1 className="mt-1 text-3xl font-semibold text-gray-950">
					Patient day
				</h1>
				<p className="mt-2 text-sm text-gray-500">
					{patient.name} · {patient.weight} kg ·{" "}
					{patient.conditions.join(" · ")}
				</p>
			</header>

			<section
				aria-labelledby="day-totals-heading"
				className="mt-8 border-y border-gray-200 py-5"
			>
				<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h2
							id="day-totals-heading"
							className="text-sm font-semibold text-gray-900"
						>
							Day totals so far
						</h2>
						<p className="mt-1 text-sm text-gray-500">
							{totalFoodCount} {totalFoodCount === 1 ? "food" : "foods"} added
						</p>
					</div>
					<div>
						<p className="text-xs text-gray-500">Carbohydrates</p>
						<p className="mt-1 text-lg font-semibold tabular-nums text-gray-950">
							{totalCarbs} g
							{dailyCarbsLimit !== null && (
								<span className="text-sm font-normal text-gray-500">
									/ {dailyCarbsLimit} g per day
								</span>
							)}
						</p>
					</div>
				</div>
			</section>

			<section aria-label="Meals" className="mt-6 divide-y divide-gray-200">
				{meals.map((meal) => {
					const mealCarbs = getMealCarbs(meal);

					return (
						<Link
							key={meal.id}
							to="/patients/$patientId/meals/$mealId"
							params={{ patientId, mealId: meal.id }}
							className="group grid gap-4 py-5 transition-colors hover:bg-gray-50 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-3"
						>
							<div className="flex min-w-0 items-start gap-4">
								<div className="min-w-0">
									<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
										<h2 className="text-lg font-semibold text-gray-900">
											{meal.name}
										</h2>
										<span className="text-sm text-gray-500">
											{meal.foods.length}{" "}
											{meal.foods.length === 1 ? "food" : "foods"}
										</span>
									</div>
									<p className="mt-1 text-sm text-gray-500">
										{meal.foods.length > 0
											? meal.foods.map((food) => food.name).join(" · ")
											: "No foods added yet"}
									</p>
								</div>
							</div>

							<div className="flex items-center justify-between gap-4 sm:justify-end">
								<div className="sm:text-right">
									<p className="text-xs text-gray-500">Carbohydrates</p>
									<p className="mt-1 text-sm font-semibold tabular-nums text-gray-900">
										{mealCarbs} g
										{carbsPerMealLimit !== null && (
											<span className="font-normal text-gray-500">
												/ {carbsPerMealLimit} g limit
											</span>
										)}
									</p>
								</div>
								<span className="inline-flex items-center gap-1 text-sm font-medium text-gray-600 group-hover:text-gray-950">
									{meal.foods.length === 0 ? <Plus size={16} /> : null}
									{meal.foods.length === 0 ? "Add food" : "Open meal"}
									<ArrowRight size={16} />
								</span>
							</div>
						</Link>
					);
				})}
			</section>
		</div>
	);
}
