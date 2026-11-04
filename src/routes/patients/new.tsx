import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import MultiSelectDropdown from "@/components/MultiSelectDropdown";
import { usePatientStore } from "@/stores/patientStore";

export const Route = createFileRoute("/patients/new")({
	component: NewPatientPage,
});

const MEDICAL_CONDITIONS = [
	"Type 2 diabetes",
	"Type 1 diabetes",
	"High blood pressure",
	"Heart failure",
	"Kidney disease stage 3",
	"Kidney disease stage 4",
];

const ALLERGIES = [
	"Peanut",
	"Shellfish",
	"Milk",
	"Egg",
	"Soy",
	"Wheat",
	"Fish",
	"Tree nuts",
];

function NewPatientPage() {
	const navigate = useNavigate();
	const addPatient = usePatientStore((state) => state.addPatient);

	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [age, setAge] = useState("");
	const [weight, setWeight] = useState("");
	const [conditions, setConditions] = useState<string[]>([]);
	const [allergies, setAllergies] = useState<string[]>([]);
	const [error, setError] = useState("");

	function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		setError("");

		const trimmedFirstName = firstName.trim();
		const trimmedLastName = lastName.trim();
		const patientAge = Number(age);
		const patientWeight = Number(weight);

		if (!trimmedFirstName || !trimmedLastName) {
			setError("First name and last name are required.");
			return;
		}

		if (
			age.trim() === "" ||
			!Number.isInteger(patientAge) ||
			patientAge < 1 ||
			patientAge > 120
		) {
			setError("Please enter a valid age between 1 and 120.");
			return;
		}

		if (
			weight.trim() === "" ||
			!Number.isFinite(patientWeight) ||
			patientWeight <= 0
		) {
			setError("Please enter a valid weight greater than 0.");
			return;
		}

		addPatient({
			firstName: trimmedFirstName,
			lastName: trimmedLastName,
			age: patientAge,
			weight: patientWeight,
			conditions,
			allergies,
		});

		navigate({ to: "/" });
	}

	return (
		<div className="min-h-screen bg-gray-50 px-4 py-8">
			<div className="mx-auto max-w-4xl">
				<Link
					to="/"
					className="text-sm font-medium text-blue-600 hover:underline"
				>
					← Back to Patient List
				</Link>

				<div className="mt-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
					<h1 className="text-3xl font-bold text-gray-900">Add New Patient</h1>

					<p className="mt-2 text-sm text-gray-500">
						Enter patient details to create a new patient profile.
					</p>

					<form
						onSubmit={handleSubmit}
						className="mt-6 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2"
					>
						{error && (
							<div
								role="alert"
								className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:col-span-2"
							>
								{error}
							</div>
						)}

						{/* First Name */}
						<div>
							<label
								htmlFor="firstName"
								className="mb-2 block text-sm font-medium text-gray-700"
							>
								First Name <span className="text-red-600">*</span>
							</label>

							<input
								id="firstName"
								type="text"
								required
								value={firstName}
								onChange={(event) => setFirstName(event.target.value)}
								placeholder="Enter first name"
								className="h-12 w-full rounded-lg border border-gray-300 px-4 text-sm focus:border-blue-500 focus:outline-none"
							/>
						</div>

						{/* Last Name */}
						<div>
							<label
								htmlFor="lastName"
								className="mb-2 block text-sm font-medium text-gray-700"
							>
								Last Name <span className="text-red-600">*</span>
							</label>

							<input
								id="lastName"
								type="text"
								required
								value={lastName}
								onChange={(event) => setLastName(event.target.value)}
								placeholder="Enter last name"
								className="h-12 w-full rounded-lg border border-gray-300 px-4 text-sm focus:border-blue-500 focus:outline-none"
							/>
						</div>

						{/* Age */}
						<div>
							<label
								htmlFor="age"
								className="mb-2 block text-sm font-medium text-gray-700"
							>
								Age (years) <span className="text-red-600">*</span>
							</label>

							<input
								id="age"
								type="number"
								min="1"
								max="120"
								step="1"
								required
								value={age}
								onChange={(event) => setAge(event.target.value)}
								placeholder="Enter age"
								className="h-12 w-full rounded-lg border border-gray-300 px-4 text-sm focus:border-blue-500 focus:outline-none"
							/>
						</div>

						{/* Weight */}
						<div>
							<label
								htmlFor="weight"
								className="mb-2 block text-sm font-medium text-gray-700"
							>
								Weight (kg) <span className="text-red-600">*</span>
							</label>

							<input
								id="weight"
								type="number"
								min="0.1"
								step="0.1"
								required
								value={weight}
								onChange={(event) => setWeight(event.target.value)}
								placeholder="Enter weight in kg"
								className="h-12 w-full rounded-lg border border-gray-300 px-4 text-sm focus:border-blue-500 focus:outline-none"
							/>
						</div>

						{/* Medical Conditions */}
						<MultiSelectDropdown
							label="Medical Conditions"
							options={MEDICAL_CONDITIONS}
							selectedValues={conditions}
							onChange={setConditions}
							placeholder="Select medical conditions"
						/>

						{/* Allergies */}
						<MultiSelectDropdown
							label="Allergies"
							options={ALLERGIES}
							selectedValues={allergies}
							onChange={setAllergies}
							placeholder="Select allergies"
						/>

						{/* Form Actions */}
						<div className="flex justify-end gap-4 border-t border-gray-200 pt-5 sm:col-span-2">
							<Link
								to="/"
								className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
							>
								Cancel
							</Link>

							<button
								type="submit"
								className="rounded-lg bg-gray-900 px-6 py-3 text-sm font-semibold text-white hover:bg-gray-700"
							>
								Save Patient
							</button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}
