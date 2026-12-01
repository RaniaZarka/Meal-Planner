import { validatePatientForm } from "./patientValidation";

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

const valid = {
	firstName: "  Anne-Marie ",
	lastName: "O'Brien",
	age: "45",
	weight: "72.5",
	conditions: ["Type 2 diabetes"],
	allergies: ["Peanut"],
};

const ok = validatePatientForm(valid);
check("valid patient passes", ok.success);
check(
	"names are trimmed and numbers converted",
	ok.success &&
		ok.data.firstName === "Anne-Marie" &&
		ok.data.age === 45 &&
		ok.data.weight === 72.5,
);

const errorFor = (changes: Partial<typeof valid>) => {
	const result = validatePatientForm({ ...valid, ...changes });
	return result.success ? {} : result.errors;
};

check(
	"empty first name",
	errorFor({ firstName: " " }).firstName === "First name is required.",
);
check(
	"numbers in last name",
	errorFor({ lastName: "Smith2" }).lastName?.includes("only letters") ?? false,
);
check(
	"name too long",
	Boolean(errorFor({ firstName: "a".repeat(51) }).firstName),
);
check("empty age", errorFor({ age: "" }).age === "Age is required.");
check(
	"age not a number",
	errorFor({ age: "abc" }).age === "Age must be a number.",
);
check("age with decimals", Boolean(errorFor({ age: "40.5" }).age));
check("age 0", Boolean(errorFor({ age: "0" }).age));
check("age 121", Boolean(errorFor({ age: "121" }).age));
check(
	"empty weight",
	errorFor({ weight: "" }).weight === "Weight is required.",
);
check(
	"weight 0",
	errorFor({ weight: "0" }).weight === "Weight must be greater than zero.",
);
check(
	"two diabetes types",
	errorFor({ conditions: ["Type 1 diabetes", "Type 2 diabetes"] })
		.conditions === "Select only one diabetes type.",
);

const many = validatePatientForm({
	...valid,
	firstName: "",
	age: "",
	weight: "",
});
check(
	"shows an error for every bad field at once",
	!many.success &&
		Boolean(many.errors.firstName && many.errors.age && many.errors.weight),
);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
