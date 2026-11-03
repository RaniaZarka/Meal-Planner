import {
	getPatientLimits,
	type Limit,
	type PatientInput,
} from "./patientLimits";

// A clash: one condition needs at least an amount, and another condition
// allows less than that for the same nutrient and scope.
export interface Clash {
	nutrient: Limit["nutrient"];
	scope: Limit["scope"];
	unit: string;
	min: number;
	max: number;
	minSetBy: string; // condition that needs at least `min`
	maxSetBy: string; // condition that allows at most `max`
	message: string;
}

function describeClash(clash: Omit<Clash, "message">): string {
	const scope = clash.scope === "meal" ? "per meal" : "per day";
	const need = `${clash.minSetBy} needs at least ${clash.min} ${clash.unit}`;
	const allow = `${clash.maxSetBy} allows at most ${clash.max} ${clash.unit}`;

	return `${need} of ${clash.nutrient} ${scope}, but ${allow}.`;
}

// Finds every nutrient where the patient's conditions cannot all be met.
export function findClashes(patient: PatientInput): Clash[] {
	const { limits } = getPatientLimits(patient);
	const clashes: Clash[] = [];

	for (const limit of limits) {
		const { min, max, minSetBy, maxSetBy } = limit;

		if (min === undefined || max === undefined) {
			continue;
		}
		if (!minSetBy || !maxSetBy || min <= max) {
			continue;
		}

		const clash = {
			nutrient: limit.nutrient,
			scope: limit.scope,
			unit: limit.unit,
			min,
			max,
			minSetBy,
			maxSetBy,
		};

		clashes.push({ ...clash, message: describeClash(clash) });
	}

	return clashes;
}
