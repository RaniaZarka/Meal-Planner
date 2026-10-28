import { evaluateLimit } from "./limitStatus";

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
console.log(`\nResults: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
	throw new Error("Some Task 5 checks failed.");
}
