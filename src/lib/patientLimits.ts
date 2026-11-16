import { dietaryConstraints } from "./constraints";

// Only the fields this function needs, so it works with the existing
// Patient type from src/data/patients.ts without changing it.
export interface PatientInput {
	weight: number;
	conditions: string[];
	fluidLimitMl?: number;
}

export type Nutrient =
	| "carbs"
	| "fiber"
	| "sodium"
	| "protein"
	| "potassium"
	| "phosphorus"
	| "calcium"
	| "energy"
	| "fluid";

export type LimitScope = "meal" | "day";

export interface Limit {
	nutrient: Nutrient;
	scope: LimitScope;
	unit: string; // "g", "mg", "ml" or "kcal" (per-kg limits are already converted)
	min?: number;
	max?: number;
	// Display name of the condition that set the limit
	minSetBy?: string;
	maxSetBy?: string;
}

export interface PatientLimits {
	limits: Limit[];
	// Conditions that could not be matched to constraints.ts
	// (for example kidney disease with no stage)
	unrecognisedConditions: string[];
}

interface ConstraintRule {
	min?: number;
	max?: number;
	unit: string;
	scope: string;
}

const conditionRules: Record<
	string,
	{ display_name: string; constraints: Record<string, ConstraintRule> }
> = dietaryConstraints.conditions;

// Turns the patient's condition text into a key from constraints.ts.
// Accepts the labels used in data/patients.ts and the keys themselves.
function toConditionKey(text: string): string | undefined {
	const value = text.trim().toLowerCase();

	if (value in conditionRules) {
		return value;
	}
	if (/diabet/.test(value) && !/type\s*1/.test(value)) {
		return "type_2_diabetes";
	}
	if (/kidney|ckd/.test(value)) {
		if (/5\s*d|dialysis/.test(value)) {
			return "ckd_stage_5d";
		}
		const stage = value.match(/[345]/)?.[0];
		return stage ? `ckd_stage_${stage}` : undefined;
	}
	if (/hypertension|blood pressure/.test(value)) {
		return "hypertension";
	}
	if (/heart failure/.test(value)) {
		return "heart_failure";
	}
	return undefined;
}

const round = (value: number) => Math.round(value * 100) / 100;

export function getPatientLimits(patient: PatientInput): PatientLimits {
	const limits: Limit[] = [];
	const unrecognisedConditions: string[] = [];
	const seenConditions = new Set<string>();

	for (const conditionText of patient.conditions) {
		const conditionKey = toConditionKey(conditionText);
		const condition = conditionKey ? conditionRules[conditionKey] : undefined;

		if (!conditionKey || !condition) {
			unrecognisedConditions.push(conditionText);
			continue;
		}
		if (seenConditions.has(conditionKey)) {
			continue;
		}
		seenConditions.add(conditionKey);

		for (const [constraintKey, rule] of Object.entries(condition.constraints)) {
			// "protein_g_per_kg_per_day" -> "protein"
			const nutrient = constraintKey.split("_")[0] as Nutrient;
			const scope = rule.scope as LimitScope;
			const isPerKg = rule.unit.endsWith("/kg");
			const unit = rule.unit.replace("/kg", "");
			const factor = isPerKg ? patient.weight : 1;

			let limit = limits.find(
				(item) => item.nutrient === nutrient && item.scope === scope,
			);
			if (!limit) {
				limit = { nutrient, scope, unit };
				limits.push(limit);
			}

			// Stricter limit wins: lowest maximum, highest minimum.
			// On a tie the first condition keeps it.
			if (rule.max !== undefined) {
				const max = round(rule.max * factor);
				if (limit.max === undefined || max < limit.max) {
					limit.max = max;
					limit.maxSetBy = condition.display_name;
				}
			}
			if (rule.min !== undefined) {
				const min = round(rule.min * factor);
				if (limit.min === undefined || min > limit.min) {
					limit.min = min;
					limit.minSetBy = condition.display_name;
				}
			}
		}
	}

	// A fluid limit set for this patient replaces the one from conditions
	if (patient.fluidLimitMl !== undefined && patient.fluidLimitMl > 0) {
		let fluid = findLimit(limits, "fluid", "day");
		if (!fluid) {
			fluid = { nutrient: "fluid", scope: "day", unit: "ml" };
			limits.push(fluid);
		}
		fluid.max = patient.fluidLimitMl;
		fluid.maxSetBy = "Patient fluid limit";
	}

	return { limits, unrecognisedConditions };
}

export function findLimit(
	limits: Limit[],
	nutrient: Nutrient,
	scope: LimitScope,
): Limit | undefined {
	return limits.find(
		(limit) => limit.nutrient === nutrient && limit.scope === scope,
	);
}
