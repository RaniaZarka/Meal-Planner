import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/patients/$patientId/review")({
	component: DayReviewPage,
});

function DayReviewPage() {
	const { patientId } = Route.useParams();

	return (
		<div>
			<h1 className="text-3xl font-bold">Day Review</h1>

			<p className="mt-2 text-gray-500">
				Daily nutrient review and sign-off will appear here.
			</p>

			<Link
				to="/patients/$patientId/day"
				params={{ patientId }}
				className="mt-6 inline-block rounded-lg border px-5 py-3"
			>
				Back to patient day
			</Link>
		</div>
	);
}
