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

export function validateMedicalConditions(conditions: string[]): string | null {
	const diabetesCount = conditions.filter(
		(condition) => getExclusiveGroup(condition) === "diabetes",
	).length;
	if (diabetesCount > 1) {
		return "Select only one diabetes type.";
	}

	const kidneyStageCount = conditions.filter(
		(condition) => getExclusiveGroup(condition) === "kidneyDiseaseStage",
	).length;
	if (kidneyStageCount > 1) {
		return "Select only one kidney disease stage.";
	}

	return null;
}
