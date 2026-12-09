import { createFileRoute, Link } from "@tanstack/react-router";
import { Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ClashWarning } from "@/components/ClashWarning";
import { FieldError } from "@/components/FieldError";
import MultiSelectDropdown from "@/components/MultiSelectDropdown";
import { findClashes } from "@/lib/clashes";
import {
	MEDICAL_CONDITIONS,
	normalizeMedicalConditions,
} from "@/lib/medicalConditions";
import { getPatientLimits, overrideKey } from "@/lib/patientLimits";
import { getPatientFullName } from "@/lib/patientName";
import {
	type PatientFormErrors,
	validatePatientForm,
} from "@/lib/patientValidation";
import { usePatientStore } from "@/stores/patientStore";

export const Route = createFileRoute("/patients/$patientId/")({
	component: PatientProfilePage,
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

function PatientProfilePage() {
	const { patientId } = Route.useParams();

	const patient = usePatientStore((state) =>
		state.patients.find((item) => item.id === patientId),
	);
	const clashes = patient ? findClashes(patient) : [];

	const updatePatient = usePatientStore((state) => state.updatePatient);

	const [isEditing, setIsEditing] = useState(false);
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [age, setAge] = useState("");
	const [weight, setWeight] = useState("");
	const [conditions, setConditions] = useState<string[]>([]);
	const [allergies, setAllergies] = useState<string[]>([]);
	const [errors, setErrors] = useState<PatientFormErrors>({});

	useEffect(() => {
		if (!patient) return;

		setFirstName(patient.firstName ?? "");
		setLastName(patient.lastName ?? "");
		setAge(patient.age !== undefined ? String(patient.age) : "");
		setWeight(String(patient.weight));
		setConditions(normalizeMedicalConditions(patient.conditions));
		setAllergies(patient.allergies);
	}, [patient]);

	function handleCancel() {
		if (!patient) return;

		setFirstName(patient.firstName ?? "");
		setLastName(patient.lastName ?? "");
		setAge(patient.age !== undefined ? String(patient.age) : "");
		setWeight(String(patient.weight));
		setConditions(normalizeMedicalConditions(patient.conditions));
		setAllergies(patient.allergies);
		setErrors({});
		setIsEditing(false);
	}

	function handleSave(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (!patient) return;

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
		updatePatient(patientId, result.data);

		setIsEditing(false);
	}

	function clearOverride(nutrient: string, scope: string) {
		if (!patient) return;

		const rest = { ...patient.limitOverrides };
		delete rest[overrideKey(nutrient, scope)];
		updatePatient(patientId, { limitOverrides: rest });
	}

	if (!patient) {
		return (
			<div className="w-full">
				<Link
					to="/"
					className="text-sm font-medium text-primary hover:underline"
				>
					← Back to Patient List
				</Link>

				<div className="mt-5 rounded-xl border border-border bg-card p-8 shadow-sm">
					<h1 className="text-2xl font-bold text-foreground">
						Patient not found
					</h1>

					<p className="mt-3 text-muted-foreground">
						This patient does not exist or has been deleted.
					</p>
				</div>
			</div>
		);
	}

	const patientLimits = getPatientLimits(patient).limits;

	return (
		<div>
			<div className="w-full">
				<Breadcrumb
					items={
						isEditing
							? [
									{ label: "Home page", link: { to: "/" } },
									{
										label: "Patient Profile",
										link: { to: "/patients/$patientId", params: { patientId } },
										// Edit is the same page, so leave edit mode like Cancel does
										onClick: handleCancel,
									},
									{ label: "Edit Patient" },
								]
							: [
									{ label: "Home page", link: { to: "/" } },
									{ label: "Patient Profile" },
								]
					}
				/>

				<div
					className={`rounded-xl border border-border bg-card shadow-sm ${
						// Tighter when editing, so the dropdown menus fit on screen
						isEditing ? "mt-3 p-4 sm:p-5" : "mt-5 p-6 sm:p-8"
					}`}
				>
					<div className="flex flex-wrap items-start justify-between gap-4">
						<div>
							<h1 className="text-3xl font-bold tracking-tight text-primary">
								{getPatientFullName(patient)}
							</h1>

							{/* <p className="mt-2 text-sm text-muted-foreground">
								Patient ID: {patient.id}
							</p> */}
						</div>

						{!isEditing && (
							<div className="flex flex-wrap items-center gap-3">
								<button
									type="button"
									onClick={() => {
										setErrors({});
										setIsEditing(true);
									}}
									className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								>
									Edit Patient
								</button>
								<Link
									to="/patients/$patientId/meals/$mealId"
									params={{ patientId, mealId: "breakfast" }}
									className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								>
									Plan Meals
								</Link>
								<Link
									to="/patients/$patientId/day"
									params={{ patientId }}
									className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								>
									Patient Day
								</Link>
							</div>
						)}
					</div>

					{isEditing ? (
						<form onSubmit={handleSave} noValidate className="mt-3 space-y-3">
							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
										aria-describedby={
											errors.lastName ? "lastName-error" : undefined
										}
										type="text"
										required
										value={lastName}
										onChange={(event) => setLastName(event.target.value)}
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
										aria-describedby={
											errors.weight ? "weight-error" : undefined
										}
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
							</div>

							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
									<FieldError
										id="conditions-error"
										message={errors.conditions}
									/>
								</div>

								{/* Allergies */}
								<MultiSelectDropdown
									label="Allergies"
									options={ALLERGIES}
									selectedValues={allergies}
									onChange={setAllergies}
									placeholder="Select allergies"
								/>
							</div>

							<div className="flex justify-end gap-3 border-t border-border pt-4">
								<button
									type="button"
									onClick={handleCancel}
									className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
								>
									Cancel
								</button>

								<button
									type="submit"
									className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								>
									Save Changes
								</button>
							</div>
						</form>
					) : (
						<div className="mt-5">
							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
								<div className="rounded-lg border border-border bg-background px-4 py-2.5">
									<p className="text-sm text-muted-foreground">Age</p>
									<p className="mt-0.5 text-base font-semibold text-foreground">
										{patient.age !== undefined
											? `${patient.age} years`
											: "Age not recorded"}
									</p>
								</div>

								<div className="rounded-lg border border-border bg-background px-4 py-2.5">
									<p className="text-sm text-muted-foreground">Weight</p>
									<p className="mt-0.5 text-base font-semibold text-foreground">
										{patient.weight} kg
									</p>
								</div>

								<div className="rounded-lg border border-border bg-background px-4 py-2.5">
									<p className="text-sm text-muted-foreground">
										Medical Conditions
									</p>
									<p className="mt-0.5 text-base font-semibold text-foreground">
										{patient.conditions.length > 0
											? patient.conditions.join(", ")
											: "None"}
									</p>
								</div>

								<div className="rounded-lg border border-border bg-background px-4 py-2.5">
									<p className="text-sm text-muted-foreground">Allergies</p>
									<p className="mt-0.5 text-base font-semibold text-foreground">
										{patient.allergies.length > 0
											? patient.allergies.join(", ")
											: "None"}
									</p>
								</div>
							</div>
						</div>
					)}
				</div>
				{!isEditing && clashes.length > 0 && (
					<div className="mt-6">
						<ClashWarning clashes={clashes} patientId={patientId} />
					</div>
				)}
				{!isEditing && (
					<div className="mt-6 rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
						<h2 className="mb-6 text-xl font-semibold text-gray-900">
							Nutrient Limits
						</h2>

						<div className="space-y-6">
							{(["day", "meal"] as const).map((scope) => {
								const limits = patientLimits.filter(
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
														{limit.min !== undefined &&
															`Min ${limit.min} ${limit.unit}`}
														{limit.min !== undefined &&
															limit.max !== undefined &&
															" "}
														{limit.max !== undefined &&
															`Max ${limit.max} ${limit.unit}`}
														{" · "}
														{limit.maxSetBy ?? limit.minSetBy}
														{(limit.maxSetBy === "Dietitian" ||
															limit.minSetBy === "Dietitian") && (
															<button
																type="button"
																onClick={() =>
																	clearOverride(limit.nutrient, limit.scope)
																}
																aria-label={`Edit ${limit.nutrient} limit`}
																className="ml-2 inline-flex items-center gap-1 rounded-md border border-primary bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
															>
																<Pencil className="size-3" aria-hidden="true" />
																Edit
															</button>
														)}
													</span>
												</li>
											))}
										</ul>
									</div>
								);
							})}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
