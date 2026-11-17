import {
	MEDICAL_CONDITIONS,
	normalizeMedicalConditions,
	validateMedicalConditions,
} from "./medicalConditions";

let passed = 0;
let failed = 0;
function check(name: string, condition: boolean) {
	if (condition) {
		console.log(`PASS: ${name}`);
		passed++;
	} else {
		console.error(`FAIL: ${name}`);
		failed++;
	}
}

const conditions = [
	"Type 1 diabetes",
	"High blood pressure",
	"Type 2 diabetes",
	"Kidney disease stage 3",
	"Kidney disease stage 5",
	"Kidney disease stage 5 on dialysis",
];
const normalized = normalizeMedicalConditions(conditions);

check(
	"Only the last diabetes type remains selected",
	normalized.includes("Type 2 diabetes") &&
		!normalized.includes("Type 1 diabetes"),
);
check(
	"Only the last kidney stage remains selected",
	normalized.includes("Kidney disease stage 5 on dialysis") &&
		!normalized.includes("Kidney disease stage 3") &&
		!normalized.includes("Kidney disease stage 5"),
);
check(
	"Different medical conditions remain selected together",
	normalized.length === 3 && normalized.includes("High blood pressure"),
);
check(
	"Stage 5 options are available",
	MEDICAL_CONDITIONS.includes("Kidney disease stage 5") &&
		MEDICAL_CONDITIONS.includes("Kidney disease stage 5 on dialysis"),
);
check(
	"One diabetes type and one kidney stage are valid together",
	validateMedicalConditions(normalized) === null,
);
check(
	"Conflicting diabetes types fail validation",
	validateMedicalConditions(["Type 1 diabetes", "Type 2 diabetes"]) !== null,
);
check(
	"Conflicting kidney stages fail validation",
	validateMedicalConditions([
		"Kidney disease stage 3",
		"Kidney disease stage 5 on dialysis",
	]) !== null,
);

console.log(`\nResults: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
	throw new Error("Some medical condition checks failed.");
}
