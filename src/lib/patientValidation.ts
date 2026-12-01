import { z } from "zod";
import { medicalConditionsSchema } from "./medicalConditions";

// Letters (any language), with single spaces, hyphens or apostrophes
// between them: "Anne-Marie", "O'Brien", "José Luis"
const namePattern = /^[\p{L}\p{M}]+(?:[ '’-][\p{L}\p{M}]+)*$/u;

const nameField = (label: string) =>
	z
		.string()
		.trim()
		.min(1, `${label} is required.`)
		.max(50, `${label} must be 50 characters or fewer.`)
		.regex(
			namePattern,
			`${label} can contain only letters, spaces, hyphens and apostrophes.`,
		);

// The form keeps numbers as text, so check it's filled in, then turn it
// into a number and check the range
const numberField = (label: string, toNumber: z.ZodType<number, string>) =>
	z.string().trim().min(1, `${label} is required.`).pipe(toNumber);

// One set of rules for the Add Patient and Edit Patient forms
export const patientFormSchema = z.object({
	firstName: nameField("First name"),
	lastName: nameField("Last name"),
	age: numberField(
		"Age",
		z.coerce
			.number<string>({ error: "Age must be a number." })
			.int("Age must be a whole number between 1 and 120.")
			.min(1, "Age must be a whole number between 1 and 120.")
			.max(120, "Age must be a whole number between 1 and 120."),
	),
	weight: numberField(
		"Weight",
		z.coerce
			.number<string>({ error: "Weight must be a number." })
			.positive("Weight must be greater than zero.")
			.max(500, "Weight must be 500 kg or less."),
	),
	// Only one diabetes type and one kidney disease stage (Zod schema in
	// medicalConditions.ts)
	conditions: medicalConditionsSchema,
	allergies: z.array(z.string()),
});

// What the form holds (text) and what we save (numbers, trimmed names)
export type PatientFormValues = z.input<typeof patientFormSchema>;
export type PatientFormData = z.output<typeof patientFormSchema>;

// One message per field, shown under that field
export type PatientFormErrors = Partial<
	Record<keyof PatientFormValues, string>
>;

export function validatePatientForm(
	values: PatientFormValues,
):
	| { success: true; data: PatientFormData }
	| { success: false; errors: PatientFormErrors } {
	const result = patientFormSchema.safeParse(values);

	if (result.success) {
		return { success: true, data: result.data };
	}

	// Keep the first message for each field
	const errors: PatientFormErrors = {};
	for (const issue of result.error.issues) {
		const field = issue.path[0] as keyof PatientFormValues;
		if (field && !errors[field]) {
			errors[field] = issue.message;
		}
	}
	return { success: false, errors };
}
