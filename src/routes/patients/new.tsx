import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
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

	const [name, setName] = useState("");
	const [weight, setWeight] = useState("");
	const [conditions, setConditions] = useState<string[]>([]);
	const [allergies, setAllergies] = useState<string[]>([]);
	const [error, setError] = useState("");

	function toggleCondition(condition: string) {
		setConditions((current) =>
			current.includes(condition)
				? current.filter((item) => item !== condition)
				: [...current, condition],
		);
	}

	function toggleAllergy(allergy: string) {
		setAllergies((current) =>
			current.includes(allergy)
				? current.filter((item) => item !== allergy)
				: [...current, allergy],
		);
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setError("");

		const trimmedName = name.trim();
		const numericWeight = Number(weight);

		if (!trimmedName) {
			setError("Please enter the patient's name.");
			return;
		}

		if (
			!weight.trim() ||
			!Number.isFinite(numericWeight) ||
			numericWeight <= 0
		) {
			setError("Please enter a valid weight greater than zero.");
			return;
		}

		// A patient can have multiple conditions and allergies.
		// The arrays are saved directly to the Zustand store.
		const savedPatient = addPatient({
			name: trimmedName,
			weight: numericWeight,
			conditions,
			allergies,
		});

		navigate({
			to: "/patients/$patientId",
			params: { patientId: savedPatient.id },
		});
	}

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
				className="mt-6 space-y-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
			>
				{/* Patient name */}
				<div>
					<label
						htmlFor="patient-name"
						className="mb-2 block text-sm font-medium text-gray-700"
					>
						Patient name
					</label>

					<input
						id="patient-name"
						type="text"
						value={name}
						onChange={(event) => setName(event.target.value)}
						placeholder="Enter patient name"
						required
						className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
					/>
				</div>

				{/* Weight */}
				<div>
					<label
						htmlFor="patient-weight"
						className="mb-2 block text-sm font-medium text-gray-700"
					>
						Weight (kg)
					</label>

					<input
						id="patient-weight"
						type="number"
						min="0.1"
						step="0.1"
						value={weight}
						onChange={(event) => setWeight(event.target.value)}
						placeholder="e.g. 75"
						required
						className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
					/>
				</div>

				{/* Medical conditions */}
				<fieldset>
					<legend className="mb-3 text-sm font-medium text-gray-700">
						Medical conditions
					</legend>

					<div className="flex flex-wrap gap-3">
						{conditionOptions.map((condition) => {
							const selected = conditions.includes(condition);

							return (
								<button
									key={condition}
									type="button"
									aria-pressed={selected}
									onClick={() => toggleCondition(condition)}
									className={`rounded-lg border px-4 py-2 text-sm transition-colors ${
										selected
											? "border-gray-900 bg-gray-900 text-white"
											: "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
									}`}
								>
									{condition}
								</button>
							);
						})}
					</div>
				</fieldset>

				{/* Allergies */}
				<fieldset>
					<legend className="mb-3 text-sm font-medium text-gray-700">
						Allergies
					</legend>

					<div className="flex flex-wrap gap-3">
						{allergyOptions.map((allergy) => {
							const selected = allergies.includes(allergy);

							return (
								<button
									key={allergy}
									type="button"
									aria-pressed={selected}
									onClick={() => toggleAllergy(allergy)}
									className={`rounded-lg border px-4 py-2 text-sm transition-colors ${
										selected
											? "border-gray-900 bg-gray-900 text-white"
											: "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
									}`}
								>
									{allergy}
								</button>
							);
						})}
					</div>
				</fieldset>

				{/* Validation error */}
				{error && (
					<p role="alert" className="text-sm text-red-600">
						{error}
					</p>
				)}

				{/* Form actions */}
				<div className="flex flex-wrap gap-3 border-t border-gray-200 pt-6">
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
