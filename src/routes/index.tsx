import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Search, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { getPatientFullName } from "@/lib/patientName";
import { usePatientStore } from "../stores/patientStore";
export const Route = createFileRoute("/")({
	component: HomePage,
});

function HomePage() {
	const patients = usePatientStore((state) => state.patients);
	const deletePatient = usePatientStore((state) => state.deletePatient);

	const [searchTerm, setSearchTerm] = useState("");

	const filteredPatients = patients.filter((patient) => {
		const search = searchTerm.trim().toLowerCase();

		return (
			getPatientFullName(patient).toLowerCase().includes(search) ||
			patient.id.toLowerCase().includes(search)
		);
	});

	function handleDelete(patientId: string, patientName: string) {
		const confirmed = window.confirm(
			`Are you sure you want to delete ${patientName}? This action cannot be undone.`,
		);

		if (confirmed) {
			deletePatient(patientId);
		}
	}

	return (
		<div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
			{/* Home page header */}
			<div className="mb-6">
				<h1 className="text-3xl font-bold text-gray-900">
					Clinical Meal Planner
				</h1>

				<p className="mt-2 text-gray-500">
					Welcome! Manage your patients and their meal plans.
				</p>
			</div>

			{/* Patient list header */}
			<div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
				<div>
					<h2 className="text-2xl font-semibold text-gray-900">Patient List</h2>

					<p className="mt-1 text-sm text-gray-500">
						View and manage your patient profiles.
					</p>
				</div>

				<div className="flex flex-col items-start gap-2 sm:items-end">
					<Link
						to="/patients/new"
						className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-700"
					>
						<Plus size={18} />
						New Patient
					</Link>

					<p className="text-xs text-gray-500">
						Total Patients:{" "}
						<span className="font-semibold text-gray-700">
							{patients.length}
						</span>
					</p>
				</div>
			</div>

			{/* Patient search */}
			<div className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
				<label
					htmlFor="patient-search"
					className="mb-2 block text-sm font-medium text-gray-700"
				>
					Search Patient
				</label>

				<div className="relative">
					<Search
						size={18}
						className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
					/>

					<input
						id="patient-search"
						type="search"
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						placeholder="Search patients by name or ID..."
						className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
					/>
				</div>
			</div>
			{/* Patient cards */}
			{filteredPatients.length === 0 ? (
				<div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
					<Users className="mx-auto text-gray-400" size={32} />

					<h3 className="mt-4 text-lg font-semibold text-gray-900">
						{patients.length === 0
							? "No patients found"
							: "No matching patients"}
					</h3>

					<p className="mt-2 text-sm text-gray-500">
						{patients.length === 0
							? "Create your first patient to get started."
							: "Try searching with a different name or patient ID."}
					</p>

					{patients.length === 0 && (
						<Link
							to="/patients/new"
							className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-700"
						>
							<Plus size={18} />
							Add Patient
						</Link>
					)}
				</div>
			) : (
				<div className="space-y-3">
					{filteredPatients.map((patient) => (
						<div
							key={patient.id}
							className="grid grid-cols-1 items-center gap-3 rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm sm:grid-cols-[minmax(0,1.2fr)_minmax(90px,0.6fr)_minmax(90px,0.6fr)_minmax(0,2fr)_minmax(0,1fr)_40px] sm:gap-4"
						>
							<div className="min-w-0">
								<p className="mb-1 text-xs text-gray-500">Patient</p>
								<Link
									to="/patients/$patientId"
									params={{ patientId: patient.id }}
									className="break-words text-sm font-semibold text-blue-600 hover:underline"
								>
									{getPatientFullName(patient)}
								</Link>
							</div>
							<div className="min-w-0">
								<p className="mb-1 text-xs text-gray-500">Age</p>
								<p className="text-sm text-gray-900">
									{patient.age !== undefined ? `${patient.age} years` : "—"}
								</p>
							</div>
							<div className="min-w-0">
								<p className="mb-1 text-xs text-gray-500">Weight</p>
								<p className="text-sm text-gray-900">{patient.weight} kg</p>
							</div>
							<div className="min-w-0">
								<p className="mb-1 text-xs text-gray-500">Medical Conditions</p>
								<p className="break-words text-sm text-gray-900">
									{patient.conditions.join(", ") || "None"}
								</p>
							</div>
							<div className="min-w-0">
								<p className="mb-1 text-xs text-gray-500">Allergies</p>
								<p className="break-words text-sm text-gray-900">
									{patient.allergies.join(", ") || "None"}
								</p>
							</div>
							<button
								type="button"
								onClick={() =>
									handleDelete(patient.id, getPatientFullName(patient))
								}
								className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
								aria-label={`Delete ${getPatientFullName(patient)}`}
								title={`Delete ${getPatientFullName(patient)}`}
							>
								<Trash2 size={18} />
							</button>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
