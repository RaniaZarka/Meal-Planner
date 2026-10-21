import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/patients/new")({
	component: NewPatientPage,
});

function NewPatientPage() {
	return (
		<div>
			<Link to="/patients" className="text-sm text-blue-600 hover:underline">
				← Back to patients
			</Link>

			<h1 className="mt-5 text-3xl font-bold">New patient</h1>

			<div className="mt-6 rounded-xl border bg-white p-8">
				<p className="text-gray-500">
					Patient form will be implemented in Task 8.
				</p>
			</div>
		</div>
	);
}
