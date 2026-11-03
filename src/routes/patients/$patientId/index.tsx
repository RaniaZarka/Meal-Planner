import { createFileRoute, Link } from "@tanstack/react-router";
import { ClashWarning } from "@/components/ClashWarning";
import { findClashes } from "@/lib/clashes";
import { usePatientStore } from "../../../stores/patientStore";
export const Route = createFileRoute("/patients/$patientId/")({
	component: PatientDetailsPage,
});

function PatientDetailsPage() {
	const { patientId } = Route.useParams();

	// Find the selected patient
	const patient = usePatientStore((state) =>
		state.patients.find((item) => item.id === patientId),
	);

	// Patient not found
	if (!patient) {
		return (
			<div className="mx-auto max-w-5xl px-4 py-8">
				<Link
					to="/"
					className="text-sm font-medium text-blue-600 hover:underline"
				>
					← Back to patients
				</Link>

				<div className="mt-6 rounded-xl border border-gray-200 bg-white p-8">
					<h1 className="text-2xl font-bold text-gray-900">
						Patient not found
					</h1>

					<p className="mt-3 text-gray-500">
						This patient does not exist or has been deleted.
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="mx-auto max-w-5xl px-4 py-8">
			{/* Back to Home */}
			<Link
				to="/"
				className="text-sm font-medium text-blue-600 hover:underline"
			>
				← Back to patients
			</Link>

			{/* Patient heading */}
			<div className="mt-6">
				<h1 className="text-3xl font-bold text-gray-900">{patient.name}</h1>

				<p className="mt-2 text-sm text-gray-500">Patient profile</p>
			</div>

			{/* Patient information */}
			<div className="mt-6 rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
				<h2 className="mb-6 text-xl font-semibold text-gray-900">
					Patient Information
				</h2>

				<div className="space-y-6">
					{/* Name */}
					<div>
						<p className="text-sm font-medium text-gray-500">Patient Name</p>

						<p className="mt-1 text-gray-900">{patient.name}</p>
					</div>

					{/* Weight */}
					<div>
						<p className="text-sm font-medium text-gray-500">Weight</p>

						<p className="mt-1 text-gray-900">{patient.weight} kg</p>
					</div>

					{/* Conditions */}
					<div>
						<p className="text-sm font-medium text-gray-500">
							Medical Conditions
						</p>

						<p className="mt-1 text-gray-900">
							{patient.conditions.length > 0
								? patient.conditions.join(", ")
								: "None"}
						</p>
					</div>

					{/* Allergies */}
					<div>
						<p className="text-sm font-medium text-gray-500">Allergies</p>

						<p className="mt-1 text-gray-900">
							{patient.allergies.length > 0
								? patient.allergies.join(", ")
								: "None"}
						</p>
					</div>
				</div>
			</div>
			<div className="mt-6">
				<ClashWarning clashes={findClashes(patient)} />
			</div>
			{/* Patient Day */}
			<Link
				to="/patients/$patientId/day"
				params={{ patientId }}
				className="mt-6 inline-flex items-center justify-center rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-700"
			>
				Open Patient Day
			</Link>
		</div>
	);
}
