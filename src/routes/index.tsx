import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Plus, Trash2, Users } from "lucide-react";
import { usePatientStore } from "../stores/patientStore";

export const Route = createFileRoute("/")({
	component: HomePage,
});

function HomePage() {
	const patients = usePatientStore((state) => state.patients);
	const deletePatient = usePatientStore((state) => state.deletePatient);

	function handleDelete(patientId: string, patientName: string) {
		const confirmed = window.confirm(
			`Are you sure you want to delete ${patientName}? This action cannot be undone.`,
		);

		if (confirmed) {
			deletePatient(patientId);
		}
	}

	return (
		<div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
			{/* Home page header */}
			<div className="mb-8">
				<h1 className="text-3xl font-bold text-gray-900">
					Clinical Meal Planner
				</h1>

				<p className="mt-2 text-gray-500">
					Welcome! Manage your patients and their meal plans.
				</p>
			</div>

			{/* Total patients */}
			<div className="mb-8 flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
				<div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
					<Users size={24} />
				</div>

				<div>
					<p className="text-sm text-gray-500">Total Patients</p>

					<p className="text-3xl font-bold text-gray-900">{patients.length}</p>
				</div>
			</div>

			{/* Patient list header */}
			<div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h2 className="text-2xl font-semibold text-gray-900">Patient List</h2>

					<p className="mt-1 text-sm text-gray-500">
						View and manage your patient profiles.
					</p>
				</div>

				{/* New Patient button */}
				<Link
					to="/patients/new"
					className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-700"
				>
					<Plus size={18} />
					New Patient
				</Link>
			</div>

			{/* Patient cards */}
			{patients.length === 0 ? (
				<div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
					<Users className="mx-auto text-gray-400" size={32} />

					<h3 className="mt-4 text-lg font-semibold text-gray-900">
						No patients found
					</h3>

					<p className="mt-2 text-sm text-gray-500">
						Create your first patient to get started.
					</p>

					<Link
						to="/patients/new"
						className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-700"
					>
						<Plus size={18} />
						Add Patient
					</Link>
				</div>
			) : (
				<div className="space-y-4">
					{patients.map((patient) => (
						<div
							key={patient.id}
							className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
						>
							{/* Patient name and actions */}
							<div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
								<div className="min-w-0">
									<h3 className="text-lg font-semibold text-gray-900">
										{patient.name}
									</h3>

									<p className="mt-1 break-all text-xs text-gray-400">
										Patient ID: {patient.id}
									</p>
								</div>

								{/* Open and Delete buttons */}
								<div className="flex flex-wrap items-center gap-3">
									<Link
										to="/patients/$patientId"
										params={{ patientId: patient.id }}
										className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
									>
										Open
										<ChevronRight size={17} />
									</Link>

									<button
										type="button"
										onClick={() => handleDelete(patient.id, patient.name)}
										className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
										aria-label={`Delete ${patient.name}`}
									>
										<Trash2 size={17} />
										Delete
									</button>
								</div>
							</div>

							{/* Patient information */}
							<div className="mt-5 grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-3">
								{/* Weight */}
								<div>
									<p className="text-xs font-medium uppercase text-gray-500">
										Weight
									</p>

									<p className="mt-1 text-sm text-gray-900">
										{patient.weight} kg
									</p>
								</div>

								{/* Medical conditions */}
								<div>
									<p className="text-xs font-medium uppercase text-gray-500">
										Medical Conditions
									</p>

									<p className="mt-1 text-sm text-gray-900">
										{patient.conditions.length > 0
											? patient.conditions.join(", ")
											: "None"}
									</p>
								</div>

								{/* Allergies */}
								<div>
									<p className="text-xs font-medium uppercase text-gray-500">
										Allergies
									</p>

									<p className="mt-1 text-sm text-gray-900">
										{patient.allergies.length > 0
											? patient.allergies.join(", ")
											: "None"}
									</p>
								</div>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
