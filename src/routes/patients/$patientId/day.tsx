import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/patients/$patientId/day")({
	component: PatientDayPage,
});

function PatientDayPage() {
	const { patientId } = Route.useParams();

	return (
		<div>
			<h1 className="text-3xl font-bold">Patient Day</h1>

			<p className="mt-2 text-gray-500">
				Breakfast, Lunch and Dinner will appear here.
			</p>

			<div className="mt-6 flex flex-wrap gap-3">
				<Link
					to="/patients/$patientId/meals/$mealId"
					params={{ patientId, mealId: "lunch" }}
					className="rounded-lg bg-gray-900 px-5 py-3 text-white"
				>
					Open Lunch
				</Link>

				<Link
					to="/patients/$patientId/review"
					params={{ patientId }}
					className="rounded-lg border px-5 py-3"
				>
					Review the day
				</Link>
			</div>
		</div>
	);
}
