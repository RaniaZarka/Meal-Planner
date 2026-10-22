import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/patients/$patientId/meals/$mealId/food/$foodId",
)({
	component: FoodCheckPage,
});

function FoodCheckPage() {
	const { patientId, mealId, foodId } = Route.useParams();

	return (
		<div>
			<h1 className="text-3xl font-bold">Food Check</h1>

			<p className="mt-2 text-gray-500">Food: {foodId}</p>

			<p className="mt-4 text-gray-500">
				Nutrient preview and warnings will appear here.
			</p>

			<Link
				to="/patients/$patientId/meals/$mealId"
				params={{ patientId, mealId }}
				className="mt-6 inline-block rounded-lg border px-5 py-3"
			>
				Cancel
			</Link>
		</div>
	);
}
