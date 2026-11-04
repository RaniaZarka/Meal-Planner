import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LimitStatusBadge } from "@/components/LimitStatusBadge";
import MultiSelectDropdown from "@/components/MultiSelectDropdown";
import { getPatientLimits } from "@/lib/patientLimits";
import { getPatientFullName } from "@/lib/patientName";
import {
	emptyPatientErrors,
	hasValidationErrors,
	type PatientFormErrors,
	validatePatient,
} from "@/lib/patientValidation";
import { usePatientStore } from "../../../stores/patientStore";
export const Route = createFileRoute("/patients/$patientId/")({
	component: PatientDetailsPage,
});

const conditionOptions = [
	"Type 2 diabetes",
	"High blood pressure",
	"Heart failure",
	"Kidney disease stage 1",
	"Kidney disease stage 2",
	"Kidney disease stage 3",
	"Kidney disease stage 4",
	"Kidney disease stage 5",
];

const allergyOptions = ["Peanut", "Shellfish", "Milk", "Egg", "Soy", "Wheat"];

function splitPatientName(name: string) {
	const parts = name.trim().split(/\s+/);

	return {
		firstName: parts[0] ?? "",
		lastName: parts.slice(1).join(" "),
	};
}

function PatientDetailsPage() {
	const { patientId } = Route.useParams();

	// Get patient from Zustand
	const patient = usePatientStore((state) =>
		state.patients.find((item) => item.id === patientId),
	);

	const updatePatient = usePatientStore((state) => state.updatePatient);

	// Edit mode
	const [isEditing, setIsEditing] = useState(false);

	// Patient form fields
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [age, setAge] = useState("");
	const [weight, setWeight] = useState("");

	// Medical information
	const [conditions, setConditions] = useState<string[]>([]);
	const [allergies, setAllergies] = useState<string[]>([]);

	// Validation errors
	const [errors, setErrors] = useState<PatientFormErrors>(emptyPatientErrors());

	// Clear validation error when user changes input
	function clearError(field: keyof PatientFormErrors) {
		setErrors((current) => ({
			...current,
			[field]: "",
		}));
	}

	// Start editing patient
	function handleEdit() {
		if (!patient) return;

		const names = splitPatientName(getPatientFullName(patient));

		setFirstName(names.firstName);
		setLastName(names.lastName);

		setAge(patient.age?.toString() ?? "");
		setWeight(patient.weight.toString());

		setConditions([...patient.conditions]);
		setAllergies([...patient.allergies]);

		setErrors(emptyPatientErrors());
		setIsEditing(true);
	}

	// Cancel editing
	function handleCancel() {
		setIsEditing(false);
		setErrors(emptyPatientErrors());
	}

	// Save updated patient
	function handleSave() {
		if (!patient) return;

		// Validate ALL FOUR fields
		const validationErrors = validatePatient({
			firstName,
			lastName,
			age,
			weight,
		});

		setErrors(validationErrors);

		// Stop saving if any field is invalid
		if (hasValidationErrors(validationErrors)) {
			return;
		}

		// // Combine first name and last name
		// const fullName = `${firstName.trim()} ${lastName.trim()}`;

		// Update patient in Zustand
		updatePatient(patientId, {
			firstName: firstName.trim(),
			lastName: lastName.trim(),
			age: Number(age),
			weight: Number(weight),
			conditions,
			allergies,
		});

		setIsEditing(false);
		setErrors(emptyPatientErrors());
	}

	// Input styling
	const inputClass = (error: string) =>
		`w-full rounded-lg border px-4 py-3 outline-none transition-colors ${
			error
				? "border-red-500 focus:border-red-500"
				: "border-gray-300 focus:border-blue-500"
		}`;

	// Patient not found
	if (!patient) {
		return (
			<div className="mx-auto max-w-5xl px-4 py-8">
				<Link to="/" className="text-sm text-blue-600 hover:underline">
					← Back to patients
				</Link>

				<div className="mt-6 rounded-xl border bg-white p-8">
					<h1 className="text-2xl font-bold">Patient not found</h1>

					<p className="mt-3 text-gray-500">
						This patient does not exist or has been deleted.
					</p>
				</div>
			</div>
		);
	}

	const names = splitPatientName(getPatientFullName(patient));

	return (
		<div className="mx-auto max-w-5xl px-4 py-8">
			{/* Back Navigation */}
			<Link to="/" className="text-sm text-blue-600 hover:underline">
				← Back to patients
			</Link>

			{/* Patient Heading */}
			<div className="mt-6">
				<h1 className="text-3xl font-bold text-gray-900">
					{getPatientFullName(patient)}
				</h1>
			</div>
			{/* Patient Information and Nutrient Limits - Side by Side */}
			<div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-5">
				{/* Patient Information - 60% */}
				<div className="min-w-0 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-3">
					{/* Header */}
					<div className="mb-6 flex items-center justify-between gap-4">
						<h2 className="text-xl font-semibold text-gray-900">
							Patient Information
						</h2>

						{!isEditing && (
							<button
								type="button"
								onClick={handleEdit}
								className="rounded-lg bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-700"
							>
								Edit Patient
							</button>
						)}
					</div>

					{/* VIEW MODE */}
					{!isEditing && (
						<div className="space-y-5">
							{/* First and Last Name */}
							<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
								<div>
									<p className="text-sm text-gray-500">First Name</p>

									<p className="mt-1 text-gray-900">{names.firstName || "—"}</p>
								</div>

								<div>
									<p className="text-sm text-gray-500">Last Name</p>

									<p className="mt-1 text-gray-900">{names.lastName || "—"}</p>
								</div>
							</div>

							{/* Age and Weight */}
							<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
								<div>
									<p className="text-sm text-gray-500">Age</p>

									<p className="mt-1 text-gray-900">
										{patient.age !== undefined ? `${patient.age} years` : "—"}
									</p>
								</div>

								<div>
									<p className="text-sm text-gray-500">Weight</p>

									<p className="mt-1 text-gray-900">{patient.weight} kg</p>
								</div>
							</div>

							{/* Medical Conditions */}
							<div>
								<p className="text-sm text-gray-500">Medical Conditions</p>

								<p className="mt-1 text-gray-900">
									{patient.conditions.length > 0
										? patient.conditions.join(", ")
										: "None"}
								</p>
							</div>

							{/* Allergies */}
							<div>
								<p className="text-sm text-gray-500">Allergies</p>

								<p className="mt-1 text-gray-900">
									{patient.allergies.length > 0
										? patient.allergies.join(", ")
										: "None"}
								</p>
							</div>
						</div>
					)}

					{/* EDIT MODE */}
					{isEditing && (
						<div className="space-y-6">
							{/* First Name and Last Name */}
							<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
								{/* First Name */}
								<div>
									<label
										htmlFor="edit-firstName"
										className="mb-2 block text-sm font-medium text-gray-700"
									>
										First Name <span className="text-red-500">*</span>
									</label>

									<input
										id="edit-firstName"
										type="text"
										value={firstName}
										maxLength={50}
										required
										onChange={(e) => {
											setFirstName(e.target.value);
											clearError("firstName");
										}}
										aria-invalid={Boolean(errors.firstName)}
										aria-describedby={
											errors.firstName ? "edit-firstName-error" : undefined
										}
										className={inputClass(errors.firstName)}
									/>

									{errors.firstName && (
										<p
											id="edit-firstName-error"
											role="alert"
											className="mt-1 text-xs text-red-600"
										>
											{errors.firstName}
										</p>
									)}
								</div>

								{/* Last Name */}
								<div>
									<label
										htmlFor="edit-lastName"
										className="mb-2 block text-sm font-medium text-gray-700"
									>
										Last Name <span className="text-red-500">*</span>
									</label>

									<input
										id="edit-lastName"
										type="text"
										value={lastName}
										maxLength={50}
										required
										onChange={(e) => {
											setLastName(e.target.value);
											clearError("lastName");
										}}
										aria-invalid={Boolean(errors.lastName)}
										aria-describedby={
											errors.lastName ? "edit-lastName-error" : undefined
										}
										className={inputClass(errors.lastName)}
									/>

									{errors.lastName && (
										<p
											id="edit-lastName-error"
											role="alert"
											className="mt-1 text-xs text-red-600"
										>
											{errors.lastName}
										</p>
									)}
								</div>
							</div>

							{/* Age and Weight */}
							<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
								{/* Age */}
								<div>
									<label
										htmlFor="edit-age"
										className="mb-2 block text-sm font-medium text-gray-700"
									>
										Age <span className="text-red-500">*</span>
									</label>

									<input
										id="edit-age"
										type="number"
										min={1}
										max={120}
										step={1}
										value={age}
										required
										onChange={(e) => {
											setAge(e.target.value);
											clearError("age");
										}}
										aria-invalid={Boolean(errors.age)}
										aria-describedby={errors.age ? "edit-age-error" : undefined}
										className={inputClass(errors.age)}
									/>

									{errors.age && (
										<p
											id="edit-age-error"
											role="alert"
											className="mt-1 text-xs text-red-600"
										>
											{errors.age}
										</p>
									)}
								</div>

								{/* Weight */}
								<div>
									<label
										htmlFor="edit-weight"
										className="mb-2 block text-sm font-medium text-gray-700"
									>
										Weight (kg) <span className="text-red-500">*</span>
									</label>

									<input
										id="edit-weight"
										type="number"
										min="0.1"
										step="0.1"
										value={weight}
										required
										onChange={(e) => {
											setWeight(e.target.value);
											clearError("weight");
										}}
										aria-invalid={Boolean(errors.weight)}
										aria-describedby={
											errors.weight ? "edit-weight-error" : undefined
										}
										className={inputClass(errors.weight)}
									/>

									{errors.weight && (
										<p
											id="edit-weight-error"
											role="alert"
											className="mt-1 text-xs text-red-600"
										>
											{errors.weight}
										</p>
									)}
								</div>
							</div>

							{/* Medical Conditions */}
							<MultiSelectDropdown
								label="Medical Conditions"
								options={conditionOptions}
								selectedValues={conditions}
								onChange={setConditions}
								placeholder="Select Medical Conditions"
							/>

							{/* Allergies */}
							<MultiSelectDropdown
								label="Allergies"
								options={allergyOptions}
								selectedValues={allergies}
								onChange={setAllergies}
								placeholder="Select Allergies"
							/>

							{/* Save and Cancel */}
							<div className="flex gap-3 border-t border-gray-200 pt-6">
								<button
									type="button"
									onClick={handleSave}
									className="rounded-lg bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-700"
								>
									Save Changes
								</button>

								<button
									type="button"
									onClick={handleCancel}
									className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100"
								>
									Cancel
								</button>
							</div>
						</div>
					)}
				</div>

				{/* Nutrient Limits card */}
				{/* Nutrient Limits - 40% */}
				<div className="min-w-0 rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
					{/* Nutrient Limits Header */}
					<div className="mb-6 flex flex-wrap items-center justify-between gap-4">
						<h2 className="text-xl font-semibold text-gray-900">
							Nutrient Limits
						</h2>

						{/* Plan Meal Button */}
						<Link
							to="/patients/$patientId/meals/$mealId"
							params={{
								patientId,
								mealId: "breakfast",
							}}
							className="inline-flex items-center justify-center rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
						>
							Plan Meal
						</Link>
					</div>

					{/* Existing Nutrient Limits Content */}
					<div className="space-y-6">
						<div className="space-y-6">
							{(["day", "meal"] as const).map((scope) => {
								const limits = getPatientLimits(patient).limits.filter(
									(limit) => limit.scope === scope,
								);

								if (limits.length === 0) return null;

								return (
									<div key={scope}>
										<p className="mb-2 text-sm font-medium text-gray-500">
											Per {scope}
										</p>

										<ul className="space-y-2">
											{limits.map((limit) => (
												<li
													key={limit.nutrient}
													className="flex items-center justify-between gap-2 rounded-lg border px-4 py-2 text-sm"
												>
													<span className="capitalize text-gray-900">
														{limit.nutrient}
													</span>

													<span className="text-gray-500">
														{limit.max !== undefined &&
															`Max ${limit.max} ${limit.unit}`}

														{limit.min !== undefined &&
															`Min ${limit.min} ${limit.unit}`}
													</span>
												</li>
											))}
										</ul>
									</div>
								);
							})}

							<div className="flex items-center justify-between gap-2 rounded-lg border px-4 py-2 text-sm">
								<span className="text-gray-900">Fluid</span>

								<LimitStatusBadge status="not-tracked" />
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
