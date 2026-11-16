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
	const [fluidLimit, setFluidLimit] = useState("");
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

		const patientFluidLimit =
			fluidLimit.trim() === "" ? undefined : Number(fluidLimit);

		if (
			patientFluidLimit !== undefined &&
			(!Number.isFinite(patientFluidLimit) || patientFluidLimit <= 0)
		) {
			setError("Please enter a fluid limit greater than 0, or leave it empty.");
			return;
		}

		addPatient({
			firstName: trimmedFirstName,
			lastName: trimmedLastName,
			age: patientAge,
			weight: patientWeight,
			conditions,
			allergies,
			fluidLimitMl: patientFluidLimit,
		});

		navigate({ to: "/" });
	}

	return (
		<div className="w-full">
			<Link to="/" className="text-sm font-medium text-primary hover:underline">
				← Back to Patient List
			</Link>

			<div className="mt-5 w-full max-w-4xl rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
				<h1 className="text-3xl font-bold tracking-tight text-foreground">
					Add New Patient
				</h1>

				<p className="mt-2 text-base text-muted-foreground">
					Enter patient details to create a new patient profile.
				</p>

				<form
					onSubmit={handleSubmit}
					className="mt-6 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2"
				>
					{error && (
						<div
							role="alert"
							className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive sm:col-span-2"
						>
							{error}
						</div>
					)}

					{/* First Name */}
					<div>
						<label
							htmlFor="firstName"
							className="mb-2 block text-base font-semibold text-foreground"
						>
							First Name <span className="text-destructive">*</span>
						</label>

						<input
							id="firstName"
							type="text"
							required
							value={firstName}
							onChange={(event) => setFirstName(event.target.value)}
							placeholder="Enter first name"
							className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
						/>
					</div>

					{/* Last Name */}
					<div>
						<label
							htmlFor="lastName"
							className="mb-2 block text-base font-semibold text-foreground"
						>
							Last Name <span className="text-destructive">*</span>
						</label>

						<input
							id="lastName"
							type="text"
							required
							value={lastName}
							onChange={(event) => setLastName(event.target.value)}
							placeholder="Enter last name"
							className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
						/>
					</div>

					{/* Age */}
					<div>
						<label
							htmlFor="age"
							className="mb-2 block text-base font-semibold text-foreground"
						>
							Age (years) <span className="text-destructive">*</span>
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
							className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
						/>
					</div>

					{/* Weight */}
					<div>
						<label
							htmlFor="weight"
							className="mb-2 block text-base font-semibold text-foreground"
						>
							Weight (kg) <span className="text-destructive">*</span>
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
							className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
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

					{/* Fluid limit */}
					<div>
						<label
							htmlFor="fluidLimit"
							className="mb-2 block text-base font-semibold text-foreground"
						>
							Fluid limit (ml/day)
						</label>

						<input
							id="fluidLimit"
							type="number"
							min="1"
							step="1"
							value={fluidLimit}
							onChange={(event) => setFluidLimit(event.target.value)}
							placeholder="Leave empty to use the conditions' limit"
							className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring"
						/>
					</div>

					{/* Form Actions */}
					<div className="flex justify-end gap-3 border-t border-border pt-5 sm:col-span-2">
						<Link
							to="/"
							className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
						>
							Cancel
						</Link>

						<button
							type="submit"
							className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							Save Patient
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
