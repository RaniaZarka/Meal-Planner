import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ClashWarning } from "@/components/ClashWarning";
import MultiSelectDropdown from "@/components/MultiSelectDropdown";
import { findClashes } from "@/lib/clashes";
import { getPatientLimits } from "@/lib/patientLimits";
import { getPatientFullName } from "@/lib/patientName";
import { usePatientStore } from "@/stores/patientStore";

export const Route = createFileRoute("/patients/$patientId/")({
	component: PatientProfilePage,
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
	const [fluidLimit, setFluidLimit] = useState("");
	const [error, setError] = useState("");

	useEffect(() => {
		if (!patient) return;

		setFirstName(patient.firstName ?? "");
		setLastName(patient.lastName ?? "");
		setAge(patient.age !== undefined ? String(patient.age) : "");
		setWeight(String(patient.weight));
		setConditions(patient.conditions);
		setAllergies(patient.allergies);
		setFluidLimit(patient.fluidLimitMl ? String(patient.fluidLimitMl) : "");
	}, [patient]);

	function handleCancel() {
		if (!patient) return;

		setFirstName(patient.firstName ?? "");
		setLastName(patient.lastName ?? "");
		setAge(patient.age !== undefined ? String(patient.age) : "");
		setWeight(String(patient.weight));
		setConditions(patient.conditions);
		setAllergies(patient.allergies);
		setFluidLimit(patient.fluidLimitMl ? String(patient.fluidLimitMl) : "");
		setError("");
		setIsEditing(false);
	}

	function handleSave(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (!patient) return;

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

		updatePatient(patientId, {
			firstName: trimmedFirstName,
			lastName: trimmedLastName,
			age: patientAge,
			weight: patientWeight,
			conditions,
			allergies,
			fluidLimitMl: patientFluidLimit,
		});

		setIsEditing(false);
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
				<Link
					to="/"
					className="text-sm font-medium text-primary hover:underline"
				>
					← Back to Patient List
				</Link>

				<div className="mt-5 rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
					<div className="flex flex-wrap items-start justify-between gap-4">
						<div>
							<p className="text-sm font-medium text-muted-foreground">
								Patient Profile
							</p>

							<h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
								{getPatientFullName(patient)}
							</h1>

							<p className="mt-2 text-base text-muted-foreground">
								Patient ID: {patient.id}
							</p>
						</div>

						{!isEditing && (
							<div className="flex flex-wrap items-center gap-3">
								<button
									type="button"
									onClick={() => {
										setError("");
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
									className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-700"
								>
									Open Patient Day
								</Link>
							</div>
						)}
					</div>

					{isEditing ? (
						<form onSubmit={handleSave} className="mt-6 space-y-5">
							{error && (
								<div
									role="alert"
									className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
								>
									{error}
								</div>
							)}

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
							</div>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
							</div>

							<div className="flex justify-end gap-3 border-t border-border pt-6">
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
						<div className="mt-6">
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<div className="flex min-h-28 flex-col justify-center rounded-lg border border-border bg-background p-5">
									<p className="text-base font-semibold text-muted-foreground">
										Age
									</p>
									<p className="mt-2 text-lg font-semibold text-foreground">
										{patient.age !== undefined
											? `${patient.age} years`
											: "Age not recorded"}
									</p>
								</div>

								<div className="flex min-h-28 flex-col justify-center rounded-lg border border-border bg-background p-5">
									<p className="text-base font-semibold text-muted-foreground">
										Weight
									</p>
									<p className="mt-2 text-lg font-semibold text-foreground">
										{patient.weight} kg
									</p>
								</div>

								<div className="flex min-h-28 flex-col justify-center rounded-lg border border-border bg-background p-5">
									<p className="text-base font-semibold text-muted-foreground">
										Medical Conditions
									</p>
									<p className="mt-2 text-lg font-semibold text-foreground">
										{patient.conditions.length > 0
											? patient.conditions.join(", ")
											: "None"}
									</p>
								</div>

								<div className="flex min-h-28 flex-col justify-center rounded-lg border border-border bg-background p-5">
									<p className="text-base font-semibold text-muted-foreground">
										Allergies
									</p>
									<p className="mt-2 text-lg font-semibold text-foreground">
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
						<ClashWarning clashes={clashes} />
					</div>
				)}
				{!isEditing && (
					<div className="mt-6 rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
						<h2 className="mb-6 text-2xl font-bold text-foreground">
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
										<p className="mb-2 text-base font-semibold text-muted-foreground">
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
														{" · "}
														{limit.maxSetBy ?? limit.minSetBy}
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
