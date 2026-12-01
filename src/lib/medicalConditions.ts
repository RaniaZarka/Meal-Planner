import { z } from "zod";

export const MEDICAL_CONDITIONS = [
	"Type 2 diabetes",
	"Type 1 diabetes",
	"High blood pressure",
	"Heart failure",
	"Kidney disease stage 3",
	"Kidney disease stage 4",
	"Kidney disease stage 5",
	"Kidney disease stage 5 on dialysis",
];

type ExclusiveConditionGroup = "diabetes" | "kidneyDiseaseStage";

const getExclusiveGroup = (
	condition: string,
): ExclusiveConditionGroup | undefined => {
	const normalized = condition.trim().toLowerCase();

	if (/^type [12] diabetes$/.test(normalized)) {
		return "diabetes";
	}
	if (
		/^(?:kidney disease|ckd) stage (?:3|4|5)(?:d| on dialysis)?$/.test(
			normalized,
		)
	) {
		return "kidneyDiseaseStage";
	}
	return undefined;
};

export function normalizeMedicalConditions(conditions: string[]): string[] {
	const normalized: string[] = [];

	for (const condition of conditions) {
		const group = getExclusiveGroup(condition);
		if (!group) {
			if (!normalized.includes(condition)) normalized.push(condition);
			continue;
		}

		const previousIndex = normalized.findIndex(
			(selected) => getExclusiveGroup(selected) === group,
		);
		if (previousIndex !== -1) normalized.splice(previousIndex, 1);
		normalized.push(condition);
	}

	return normalized;
}

const countInGroup = (conditions: string[], group: ExclusiveConditionGroup) =>
	conditions.filter((condition) => getExclusiveGroup(condition) === group)
		.length;

// Zod rules for a patient's conditions: at most one diabetes type and at
// most one kidney disease stage. Text is accepted (not only the list
// above), so older saved patients with "CKD stage 4" still pass.
export const medicalConditionsSchema = z
	.array(z.string().trim().min(1))
	.refine(
		(conditions) => countInGroup(conditions, "diabetes") <= 1,
		"Select only one diabetes type.",
	)
	.refine(
		(conditions) => countInGroup(conditions, "kidneyDiseaseStage") <= 1,
		"Select only one kidney disease stage.",
	);

// The first error message, or null when the conditions are fine.
// Runs the Zod schema above.
export function validateMedicalConditions(conditions: string[]): string | null {
	const result = medicalConditionsSchema.safeParse(conditions);
	return result.success ? null : (result.error.issues[0]?.message ?? null);
}
