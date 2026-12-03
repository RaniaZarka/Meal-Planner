import { evaluateDayLimit, evaluateLimit } from "./limitStatus";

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
const testCases = [
	{ total: 35, limit: 45, expected: "safe" },
	{ total: 36, limit: 45, expected: "close" },
	{ total: 45, limit: 45, expected: "close" },
	{ total: 46, limit: 45, expected: "broken" },
] as const;
for (const test of testCases) {
	const result = evaluateLimit({ total: test.total, limit: test.limit });
	check(
		`${test.total}/${test.limit} returns ${test.expected}`,
		result.status === test.expected,
	);
	console.log(`Percentage: ${result.percentage}%`);
}
const incomplete = evaluateLimit({ total: null, limit: 45 });
check(
	"Missing nutrient data returns incomplete",
	incomplete.status === "incomplete",
);
const minimum = evaluateLimit({ total: 30, limit: 40, minimum: true });
check("Minimum requirement calculates 10 remaining", minimum.remaining === 10);
// Minimum targets: under the minimum is only broken once the day is finished
const planning = evaluateDayLimit({ total: 18, min: 25, dayFinished: false });
check(
	"Under minimum while planning needs more, 7 still needed",
	planning.status === "needs-more" && planning.stillNeeded === 7,
);
const finishedLow = evaluateDayLimit({ total: 18, min: 25, dayFinished: true });
check(
	"Under minimum on a finished day is below-minimum, not broken",
	finishedLow.status === "below-minimum",
);
const reached = evaluateDayLimit({ total: 30, min: 25, dayFinished: true });
check("Minimum reached is safe", reached.status === "safe");
const overMax = evaluateDayLimit({ total: 50, max: 45, dayFinished: false });
check(
	"Over a maximum is broken even while planning",
	overMax.status === "broken",
);

console.log(`\nResults: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
	throw new Error("Some limit status checks failed.");
}
