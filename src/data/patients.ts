export type Patient = {
	id: string;
	firstName: string;
	lastName: string;
	age: number;
	weight: number;
	conditions: string[];
	allergies: string[];
	// A dietitian's manual decision for a nutrient+scope, keyed by
	// `${nutrient}:${scope}` (see lib/patientLimits.ts's overrideKey).
	limitOverrides?: Record<string, { min?: number; max?: number }>;
};

export const patients: Patient[] = [
	{
		id: "A",
		firstName: "Jakab",
		lastName: "Soren",
		age: 50,
		weight: 75,
		conditions: ["Type 2 diabetes", "Kidney disease stage 3"],
		allergies: ["Peanut"],
	},
	{
		id: "B",
		firstName: "Maria",
		lastName: "Johnson",
		age: 60,
		weight: 82,
		conditions: ["High blood pressure"],
		allergies: [],
	},
	{
		id: "C",
		firstName: "Smith",
		lastName: "Williams",
		age: 70,
		weight: 60,
		conditions: ["Heart failure", "Kidney disease stage 4"],
		allergies: ["Shellfish"],
	},
];
