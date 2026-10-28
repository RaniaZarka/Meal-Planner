export type LimitStatus = "safe" | "close" | "broken" | "incomplete";

export interface LimitStatusResult {
	status: LimitStatus;
	percentage: number | null;
	remaining: number;
}

interface EvaluateLimitOptions {
	total: number | null;
	limit: number;
	hasMissingData?: boolean;
	minimum?: boolean;
}

export function evaluateLimit({
	total,
	limit,
	hasMissingData = false,
	minimum = false,
}: EvaluateLimitOptions): LimitStatusResult {
	if (!Number.isFinite(limit) || limit < 0) {
		throw new Error("Limit must be a non-negative number.");
	}

	// Missing nutrient information must not be treated as zero.
	if (
		hasMissingData ||
		total === null ||
		!Number.isFinite(total) ||
		total < 0
	) {
		return {
			status: "incomplete",
			percentage: null,
			remaining: 0,
		};
	}

	// Calculate how much is still needed for a minimum requirement.
	const remaining = minimum
		? Math.max(0, limit - total)
		: Math.max(0, limit - total);

	// Handle a zero limit without dividing by zero.
	const percentage =
		limit === 0 ? (total === 0 ? 0 : Infinity) : (total / limit) * 100;

	let status: LimitStatus;

	if (percentage < 80) {
		status = "safe";
	} else if (percentage <= 100) {
		status = "close";
	} else {
		status = "broken";
	}

	return {
		status,
		percentage,
		remaining,
	};
}
