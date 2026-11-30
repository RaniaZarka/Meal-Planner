import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { FieldError } from "@/components/FieldError";
import MultiSelectDropdown from "@/components/MultiSelectDropdown";
import {
	MEDICAL_CONDITIONS,
	normalizeMedicalConditions,
} from "@/lib/medicalConditions";
import {
	type PatientFormErrors,
	validatePatientForm,
} from "@/lib/patientValidation";
import { usePatientStore } from "@/stores/patientStore";

export const Route = createFileRoute("/patients/new")({
	component: NewPatientPage,
});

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
	const [errors, setErrors] = useState<PatientFormErrors>({});

	function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
		event.preventDefault();

		// Check every field with the shared Zod schema
		const result = validatePatientForm({
			firstName,
			lastName,
			age,
			weight,
			conditions,
			allergies,
		});

		if (!result.success) {
			setErrors(result.errors);
			return;
		}

		setErrors({});
		addPatient(result.data);

		navigate({ to: "/" });
	}

	return (
		<div className="w-full">
			<Breadcrumb
				items={[
					{ label: "Home page", link: { to: "/" } },
					{ label: "Add New Patient" },
				]}
			/>

			{/* Same sizes as the Edit Patient form */}
			<div className="mt-3 w-full rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
				<h1 className="text-3xl font-bold tracking-tight text-foreground">
					New Patient
				</h1>

				{/* 	<p className="mt-2 text-sm text-muted-foreground">
					Enter patient details to create a new patient profile.
				</p>
 */}
				<form
					onSubmit={handleSubmit}
					noValidate
					className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"
				>
					{/* First Name */}
					<div>
						<label
							htmlFor="firstName"
							className="mb-1 block text-sm font-medium text-foreground"
						>
							First Name <span className="text-destructive">*</span>
						</label>

						<input
							id="firstName"
							aria-invalid={Boolean(errors.firstName)}
							aria-describedby={
								errors.firstName ? "firstName-error" : undefined
							}
							type="text"
							required
							value={firstName}
							onChange={(event) => setFirstName(event.target.value)}
							placeholder="Enter first name"
							className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
						/>
						<FieldError id="firstName-error" message={errors.firstName} />
					</div>

					{/* Last Name */}
					<div>
						<label
							htmlFor="lastName"
							className="mb-1 block text-sm font-medium text-foreground"
						>
							Last Name <span className="text-destructive">*</span>
						</label>

						<input
							id="lastName"
							aria-invalid={Boolean(errors.lastName)}
							aria-describedby={errors.lastName ? "lastName-error" : undefined}
							type="text"
							required
							value={lastName}
							onChange={(event) => setLastName(event.target.value)}
							placeholder="Enter last name"
							className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
						/>
						<FieldError id="lastName-error" message={errors.lastName} />
					</div>

					{/* Age */}
					<div>
						<label
							htmlFor="age"
							className="mb-1 block text-sm font-medium text-foreground"
						>
							Age (years) <span className="text-destructive">*</span>
						</label>

						<input
							id="age"
							aria-invalid={Boolean(errors.age)}
							aria-describedby={errors.age ? "age-error" : undefined}
							type="number"
							min="1"
							max="120"
							step="1"
							required
							value={age}
							onChange={(event) => setAge(event.target.value)}
							placeholder="Enter age"
							className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
						/>
						<FieldError id="age-error" message={errors.age} />
					</div>

					{/* Weight */}
					<div>
						<label
							htmlFor="weight"
							className="mb-1 block text-sm font-medium text-foreground"
						>
							Weight (kg) <span className="text-destructive">*</span>
						</label>

						<input
							id="weight"
							aria-invalid={Boolean(errors.weight)}
							aria-describedby={errors.weight ? "weight-error" : undefined}
							type="number"
							min="0.1"
							step="0.1"
							required
							value={weight}
							onChange={(event) => setWeight(event.target.value)}
							placeholder="Enter weight in kg"
							className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
						/>
						<FieldError id="weight-error" message={errors.weight} />
					</div>

					{/* Medical Conditions */}
					<div>
						<MultiSelectDropdown
							label="Medical Conditions"
							options={MEDICAL_CONDITIONS}
							selectedValues={conditions}
							onChange={(values) =>
								setConditions(normalizeMedicalConditions(values))
							}
							placeholder="Select medical conditions"
						/>
						<FieldError id="conditions-error" message={errors.conditions} />
					</div>

					{/* Allergies */}
					<MultiSelectDropdown
						label="Allergies"
						options={ALLERGIES}
						selectedValues={allergies}
						onChange={setAllergies}
						placeholder="Select allergies"
					/>

					{/* Form Actions */}
					<div className="flex justify-end gap-3 border-t border-border pt-4 sm:col-span-2">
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
