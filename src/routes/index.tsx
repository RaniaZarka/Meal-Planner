import { createFileRoute, Link } from "@tanstack/react-router";
import {
	ChevronLeft,
	ChevronRight,
	Plus,
	Search,
	Trash2,
	Users,
} from "lucide-react";
import { useState } from "react";
import { AppLogo } from "@/components/AppLogo";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { getPatientFullName } from "@/lib/patientName";
import { usePatientStore } from "../stores/patientStore";
export const Route = createFileRoute("/")({
	component: HomePage,
});

const PATIENTS_PER_PAGE = 10;

function HomePage() {
	const patients = usePatientStore((state) => state.patients);
	const deletePatient = usePatientStore((state) => state.deletePatient);

	const [searchTerm, setSearchTerm] = useState("");
	const [currentPage, setCurrentPage] = useState(1);

	const search = searchTerm.trim().toLowerCase();
	const filteredPatients = patients
		.filter((patient) => {
			return (
				getPatientFullName(patient).toLowerCase().includes(search) ||
				patient.id.toLowerCase().includes(search)
			);
		})
		.sort((a, b) =>
			getPatientFullName(a).localeCompare(getPatientFullName(b), undefined, {
				sensitivity: "base",
			}),
		);
	const pageCount = Math.ceil(filteredPatients.length / PATIENTS_PER_PAGE);
	const displayPage = Math.min(currentPage, Math.max(pageCount, 1));
	const firstPatientIndex = (displayPage - 1) * PATIENTS_PER_PAGE;
	const pagePatients = filteredPatients.slice(
		firstPatientIndex,
		firstPatientIndex + PATIENTS_PER_PAGE,
	);

	// The patient waiting for a yes/no in the delete dialog
	const [patientToDelete, setPatientToDelete] = useState<{
		id: string;
		name: string;
	} | null>(null);

	function handleDelete(patientId: string, patientName: string) {
		setPatientToDelete({ id: patientId, name: patientName });
	}

	return (
		<div className="space-y-8">
			<ConfirmDialog
				open={patientToDelete !== null}
				title="Delete patient?"
				message={`Are you sure you want to delete ${patientToDelete?.name ?? "this patient"}? This action cannot be undone.`}
				confirmLabel="Delete patient"
				onConfirm={() => {
					if (patientToDelete) deletePatient(patientToDelete.id);
					setPatientToDelete(null);
				}}
				onCancel={() => setPatientToDelete(null)}
			/>

			{/* Home page header */}
			<div>
				<h1>
					<AppLogo />
				</h1>

				{/* 	<p className="mt-3 text-base text-muted-foreground">
					Welcome! Manage your patients and their meal plans.
				</p> */}
			</div>

			{/* Patient list header */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
				<div>
					<h2 className="text-xl font-semibold text-foreground">
						Patient List
					</h2>

					{/* <p className="mt-1 text-sm text-muted-foreground">
						View and manage your patient profiles.
					</p> */}
				</div>

				<div className="flex flex-col items-start gap-2 sm:items-end">
					<Link
						to="/patients/new"
						className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						<Plus size={18} />
						New Patient
					</Link>

					<p className="text-xs text-muted-foreground">
						Total Patients:{" "}
						<span className="font-semibold text-foreground">
							{patients.length}
						</span>
					</p>
				</div>
			</div>

			{/* Patient search */}
			{/* <div className="rounded-xl border border-border bg-card p-4 shadow-sm"> */}
			{/* 	<label
					htmlFor="patient-search"
					className="mb-2 block text-sm font-medium text-foreground"
				>
					Search Patient
				</label> */}

			<div className="relative">
				<Search
					size={18}
					className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
				/>

				<input
					id="patient-search"
					type="search"
					value={searchTerm}
					onChange={(e) => {
						setSearchTerm(e.target.value);
						setCurrentPage(1);
					}}
					placeholder="Search patients by name or ID..."
					className="w-full rounded-lg border border-input bg-background py-3 pl-10 pr-4 text-sm text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
				/>
			</div>
			{/* </div> */}
			{/* Patient cards */}
			{filteredPatients.length === 0 ? (
				<div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
					<Users className="mx-auto text-muted-foreground" size={32} />

					<h3 className="mt-4 text-lg font-semibold text-foreground">
						{patients.length === 0
							? "No patients found"
							: "No matching patients"}
					</h3>

					<p className="mt-2 text-sm text-muted-foreground">
						{patients.length === 0
							? "Create your first patient to get started."
							: "Try searching with a different name or patient ID."}
					</p>

					{patients.length === 0 && (
						<Link
							to="/patients/new"
							className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
						>
							<Plus size={18} />
							Add Patient
						</Link>
					)}
				</div>
			) : (
				<div className="space-y-3">
					{pagePatients.map((patient) => (
						<div
							key={patient.id}
							className="grid grid-cols-1 items-center gap-3 rounded-xl border border-border bg-card px-5 py-4 shadow-sm transition-shadow hover:shadow-md sm:grid-cols-[minmax(0,1.2fr)_minmax(90px,0.6fr)_minmax(90px,0.6fr)_minmax(0,2fr)_minmax(0,1fr)_40px] sm:gap-4"
						>
							<div className="min-w-0">
								<p className="mb-1 text-xs text-muted-foreground">Patient</p>
								<Link
									to="/patients/$patientId"
									params={{ patientId: patient.id }}
									className="break-words text-sm font-semibold text-primary hover:underline"
								>
									{getPatientFullName(patient)}
								</Link>
							</div>
							<div className="min-w-0">
								<p className="mb-1 text-xs text-muted-foreground">Age</p>
								<p className="text-sm text-foreground">
									{patient.age !== undefined ? `${patient.age} years` : "—"}
								</p>
							</div>
							<div className="min-w-0">
								<p className="mb-1 text-xs text-muted-foreground">Weight</p>
								<p className="text-sm text-foreground">{patient.weight} kg</p>
							</div>
							<div className="min-w-0">
								<p className="mb-1 text-xs text-muted-foreground">
									Medical Conditions
								</p>
								<p className="break-words text-sm text-foreground">
									{patient.conditions.join(", ") || "None"}
								</p>
							</div>
							<div className="min-w-0">
								<p className="mb-1 text-xs text-muted-foreground">Allergies</p>
								<p className="break-words text-sm text-foreground">
									{patient.allergies.join(", ") || "None"}
								</p>
							</div>
							<button
								type="button"
								onClick={() =>
									handleDelete(patient.id, getPatientFullName(patient))
								}
								className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								aria-label={`Delete ${getPatientFullName(patient)}`}
								title={`Delete ${getPatientFullName(patient)}`}
							>
								<Trash2 size={18} />
							</button>
						</div>
					))}

					<nav
						aria-label="Patient list pagination"
						className="flex flex-col items-center justify-between gap-3 pt-2 sm:flex-row"
					>
						<p className="text-sm text-muted-foreground">
							Showing {firstPatientIndex + 1}–
							{Math.min(
								firstPatientIndex + PATIENTS_PER_PAGE,
								filteredPatients.length,
							)}{" "}
							of {filteredPatients.length} patients
						</p>

						<div className="flex items-center gap-2">
							<button
								type="button"
								disabled={displayPage === 1}
								onClick={() => setCurrentPage(displayPage - 1)}
								className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
								aria-label="Previous page"
							>
								<ChevronLeft size={16} aria-hidden="true" />
								Previous
							</button>
							<span
								aria-live="polite"
								className="min-w-20 text-center text-sm text-muted-foreground"
							>
								Page {displayPage} of {pageCount}
							</span>
							<button
								type="button"
								disabled={displayPage >= pageCount}
								onClick={() => setCurrentPage(displayPage + 1)}
								className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
								aria-label="Next page"
							>
								Next
								<ChevronRight size={16} aria-hidden="true" />
							</button>
						</div>
					</nav>
				</div>
			)}
		</div>
	);
}
