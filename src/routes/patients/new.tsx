import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import MultiSelectDropdown from "@/components/MultiSelectDropdown";
import {
	emptyPatientErrors,
	hasValidationErrors,
	type PatientFormErrors,
	validatePatient,
} from "@/lib/patientValidation";
import { usePatientStore } from "../../stores/patientStore";

export const Route = createFileRoute("/patients/new")({
	component: NewPatientPage,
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

function NewPatientPage() {
	const navigate = useNavigate();
	const addPatient = usePatientStore((state) => state.addPatient);

	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [age, setAge] = useState("");
	const [weight, setWeight] = useState("");

	const [conditions, setConditions] = useState<string[]>([]);
	const [allergies, setAllergies] = useState<string[]>([]);

	const [errors, setErrors] = useState<PatientFormErrors>(emptyPatientErrors());

	function clearError(field: keyof PatientFormErrors) {
		setErrors((current) => ({
			...current,
			[field]: "",
		}));
	}

	<MultiSelectDropdown
		label="Medical Conditions"
		options={conditionOptions}
		selectedValues={conditions}
		onChange={setConditions}
	/>;

	<MultiSelectDropdown
		label="Allergies"
		options={allergyOptions}
		selectedValues={allergies}
		onChange={setAllergies}
	/>;

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		const validationErrors = validatePatient({
			firstName,
			lastName,
			age,
			weight,
		});

		setErrors(validationErrors);

		if (hasValidationErrors(validationErrors)) {
			return;
		}

		const savedPatient = addPatient({
			firstName: firstName.trim(),
			lastName: lastName.trim(),
			age: Number(age),
			weight: Number(weight),
			conditions,
			allergies,
		});

		navigate({
			to: "/patients/$patientId",
			params: { patientId: savedPatient.id },
		});
	}

	const inputClass = (error: string) =>
		`w-full rounded-lg border px-4 py-3 outline-none ${
			error
				? "border-red-500 focus:border-red-500"
				: "border-gray-300 focus:border-blue-500"
		}`;

	return (
		<div className="mx-auto max-w-5xl">
			<Link to="/" className="text-sm text-blue-600 hover:underline">
				← Back to patients
			</Link>

			<h1 className="mt-5 text-3xl font-bold text-gray-900">New patient</h1>

			<p className="mt-2 text-sm text-gray-500">
				Enter the patient's details to create a profile.
			</p>

			<form
				onSubmit={handleSubmit}
				noValidate
				className="mt-6 space-y-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
			>
				{/* First Name and Last Name */}
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div>
						<label
							htmlFor="firstName"
							className="mb-2 block text-sm font-medium text-gray-700"
						>
							First Name *
						</label>

						<input
							id="firstName"
							type="text"
							value={firstName}
							maxLength={50}
							onChange={(e) => {
								setFirstName(e.target.value);
								clearError("firstName");
							}}
							placeholder="Enter first name"
							aria-invalid={Boolean(errors.firstName)}
							aria-describedby={
								errors.firstName ? "firstName-error" : undefined
							}
							className={inputClass(errors.firstName)}
						/>

						{errors.firstName && (
							<p
								id="firstName-error"
								role="alert"
								className="mt-1 text-xs text-red-600"
							>
								{errors.firstName}
							</p>
						)}
					</div>

					<div>
						<label
							htmlFor="lastName"
							className="mb-2 block text-sm font-medium text-gray-700"
						>
							Last Name *
						</label>

						<input
							id="lastName"
							type="text"
							value={lastName}
							maxLength={50}
							onChange={(e) => {
								setLastName(e.target.value);
								clearError("lastName");
							}}
							placeholder="Enter last name"
							aria-invalid={Boolean(errors.lastName)}
							aria-describedby={errors.lastName ? "lastName-error" : undefined}
							className={inputClass(errors.lastName)}
						/>

						{errors.lastName && (
							<p
								id="lastName-error"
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
					<div>
						<label
							htmlFor="age"
							className="mb-2 block text-sm font-medium text-gray-700"
						>
							Age *
						</label>

						<input
							id="age"
							type="number"
							min={1}
							max={120}
							step={1}
							value={age}
							onChange={(e) => {
								setAge(e.target.value);
								clearError("age");
							}}
							placeholder="Enter age"
							aria-invalid={Boolean(errors.age)}
							aria-describedby={errors.age ? "age-error" : undefined}
							className={inputClass(errors.age)}
						/>

						{errors.age && (
							<p
								id="age-error"
								role="alert"
								className="mt-1 text-xs text-red-600"
							>
								{errors.age}
							</p>
						)}
					</div>

					<div>
						<label
							htmlFor="weight"
							className="mb-2 block text-sm font-medium text-gray-700"
						>
							Weight (kg) *
						</label>

						<input
							id="weight"
							type="number"
							min="0.1"
							step="0.1"
							value={weight}
							onChange={(e) => {
								setWeight(e.target.value);
								clearError("weight");
							}}
							placeholder="e.g. 75"
							aria-invalid={Boolean(errors.weight)}
							aria-describedby={errors.weight ? "weight-error" : undefined}
							className={inputClass(errors.weight)}
						/>

						{errors.weight && (
							<p
								id="weight-error"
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

				{/* Form Actions */}
				<div className="flex gap-3 border-t border-gray-200 pt-6">
					<button
						type="submit"
						className="rounded-lg bg-gray-900 px-6 py-3 text-sm font-medium text-white hover:bg-gray-700"
					>
						Save patient
					</button>

					<Link
						to="/patients"
						className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100"
					>
						Cancel
					</Link>
				</div>
			</form>
		</div>
	);
}
