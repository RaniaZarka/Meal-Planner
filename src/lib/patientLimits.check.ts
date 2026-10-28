import { patients } from "../data/patients";
import { findLimit, getPatientLimits } from "./patientLimits";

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

// Patient A: Type 2 diabetes + CKD stage 3, 75 kg
const patientA = patients[0];
const { limits: a, unrecognisedConditions } = getPatientLimits(patientA);
check(
	"Patient A has no unrecognised conditions",
	unrecognisedConditions.length === 0,
);
check("A carbs max 45 g per meal", findLimit(a, "carbs", "meal")?.max === 45);
check(
	"A carbs per meal set by diabetes",
	findLimit(a, "carbs", "meal")?.maxSetBy === "Type 2 Diabetes",
);
check("A carbs max 135 g per day", findLimit(a, "carbs", "day")?.max === 135);
check("A fiber min 28 g per day", findLimit(a, "fiber", "day")?.min === 28);
check(
	"A protein max 45 g per day (0.6 x 75 kg)",
	findLimit(a, "protein", "day")?.max === 45,
);
check(
	"A protein set by CKD stage 3",
	findLimit(a, "protein", "day")?.maxSetBy ===
		"Chronic Kidney Disease (Stage 3)",
);
check(
	"A potassium max 2500 mg",
	findLimit(a, "potassium", "day")?.max === 2500,
);
check(
	"A phosphorus max 1000 mg",
	findLimit(a, "phosphorus", "day")?.max === 1000,
);
check("A sodium max 2300 mg", findLimit(a, "sodium", "day")?.max === 2300);
check("A has no fluid limit", findLimit(a, "fluid", "day") === undefined);

// Patient D (task 11): 65 kg with CKD stage 3 -> protein 39 g per day
const d = getPatientLimits({
	weight: 65,
	conditions: ["Kidney disease stage 3"],
});
check(
	"65 kg CKD 3 protein max 39 g",
	findLimit(d.limits, "protein", "day")?.max === 39,
);

// Stricter limit wins: Patient C (heart failure + CKD stage 4), 60 kg
const c = getPatientLimits(patients[2]).limits;
check(
	"C sodium 2000 (heart failure beats 2300)",
	findLimit(c, "sodium", "day")?.max === 2000,
);
check(
	"C sodium set by Heart Failure",
	findLimit(c, "sodium", "day")?.maxSetBy === "Heart Failure",
);
check(
	"C fluid 1500 (CKD 4 beats 2000)",
	findLimit(c, "fluid", "day")?.max === 1500,
);
check(
	"C potassium 2000 (stage 4)",
	findLimit(c, "potassium", "day")?.max === 2000,
);
check(
	"C protein 36 g (0.6 x 60 kg)",
	findLimit(c, "protein", "day")?.max === 36,
);

// Minimum and maximum both kept, so a clash can be found later (task 22)
const clash = getPatientLimits({
	weight: 70,
	conditions: ["High blood pressure", "Kidney disease stage 3"],
}).limits;
const potassium = findLimit(clash, "potassium", "day");
check("Hypertension + CKD 3 potassium min 3510", potassium?.min === 3510);
check("Hypertension + CKD 3 potassium max 2500", potassium?.max === 2500);

// Kidney disease without a stage is reported, not guessed
const noStage = getPatientLimits({
	weight: 70,
	conditions: ["Kidney disease"],
});
check(
	"Kidney disease with no stage is unrecognised",
	noStage.unrecognisedConditions.length === 1,
);

console.log(`\nResults: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
	throw new Error("Some Task 4 checks failed.");
}
