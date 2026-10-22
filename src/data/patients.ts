export type Patient = {
	id: string;
	name: string;
	weight: number;
	conditions: string[];
	allergies: string[];
};

export const patients: Patient[] = [
	{
		id: "A",
		name: "Jakab",
		weight: 75,
		conditions: ["Type 2 diabetes", "Kidney disease stage 3"],
		allergies: ["Peanut"],
	},
	{
		id: "B",
		name: "Maria",
		weight: 82,
		conditions: ["High blood pressure"],
		allergies: [],
	},
	{
		id: "C",
		name: "Smith",
		weight: 60,
		conditions: ["Heart failure", "Kidney disease stage 4"],
		allergies: ["Shellfish"],
	},
];
