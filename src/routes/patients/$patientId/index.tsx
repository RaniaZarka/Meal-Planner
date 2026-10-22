import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/patients/$patientId/")({
	component: PatientPage,
});

function PatientPage() {
	const { patientId } = Route.useParams();

	return (
		<div>
			<Link to="/patients" className="text-blue-600">
				← Back to patients
			</Link>

			<h1 className="mt-6 text-3xl font-bold">Patient {patientId}</h1>

			<p className="mt-3 text-gray-500">
				Patient details and limits will appear here.
			</p>

			<Link
				to="/patients/$patientId/day"
				params={{ patientId }}
				className="mt-6 inline-block rounded-lg bg-gray-900 px-5 py-3 text-white"
			>
				Open patient day
			</Link>
		</div>
	);
}
