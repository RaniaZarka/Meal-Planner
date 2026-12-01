import { validateLimitOverride } from "./limitOverrideValidation";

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

const run = (min: string, max: string) => validateLimitOverride({ min, max });
const errorsOf = (min: string, max: string) => {
	const result = run(min, max);
	return result.success ? {} : result.errors;
};

const both = run(" 40 ", "60");
check(
	"valid min and max become numbers",
	both.success && both.data.min === 40 && both.data.max === 60,
);

const onlyMax = run("", "60");
check(
	"empty min means no min",
	onlyMax.success && onlyMax.data.min === undefined && onlyMax.data.max === 60,
);

const nothing = run("", "");
check(
	"both empty is allowed (clears the override)",
	nothing.success &&
		nothing.data.min === undefined &&
		nothing.data.max === undefined,
);

check("min 0 is allowed", run("0", "10").success);
check(
	"min equal to max is blocked",
	errorsOf("50", "50").range === "The min has to be less than the max.",
);
check("min above max is blocked", Boolean(errorsOf("60", "40").range));
check(
	"negative min is blocked",
	errorsOf("-5", "10").min === "Min can't be negative.",
);
check(
	"negative max is blocked",
	errorsOf("", "-1").max === "Max can't be negative.",
);
check("text is blocked", errorsOf("abc", "10").min === "Min must be a number.");
check("decimals are allowed", run("0.5", "1.5").success);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
