import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/patients/$patientId/meals/$mealId/")({
	component: MealBuilderPage,
});

function MealBuilderPage() {
	const { patientId, mealId } = Route.useParams();

	return (
		<div>
			<h1 className="text-3xl font-bold capitalize">{mealId} Meal Builder</h1>

			<p className="mt-2 text-gray-500">
				Food search, current meal and daily limits will appear here.
			</p>

			<Link
				to="/patients/$patientId/meals/$mealId/food/$foodId"
				params={{ patientId, mealId, foodId: "example-food" }}
				className="mt-6 inline-block rounded-lg bg-gray-900 px-5 py-3 text-white"
			>
				Check example food
			</Link>
		</div>
	);
}
