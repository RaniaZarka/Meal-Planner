import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/patients/")({
	component: PatientsPage,
});

function PatientsPage() {
	return (
		<div>
			<div className="mb-8 flex flex-wrap items-center justify-between gap-4">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Patients</h1>

					<p className="mt-2 text-gray-500">
						Select a patient or create a new profile.
					</p>
				</div>

				<Link
					to="/patients/new"
					className="flex items-center gap-2 rounded-lg bg-gray-900 px-5 py-3 font-medium text-white hover:bg-gray-700"
				>
					<Plus size={18} />
					New patient
				</Link>
			</div>

			<div className="rounded-xl border border-gray-200 bg-white p-8">
				<p className="text-gray-500">Patient cards will be added in Task 7.</p>
			</div>
		</div>
	);
}
