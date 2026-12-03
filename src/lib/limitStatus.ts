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

export type DayLimitStatus = LimitStatus | "needs-more" | "below-minimum";

export interface DayLimitResult {
	status: DayLimitStatus;
	percentage: number | null;
	// How much is still needed to reach the minimum (0 when reached)
	stillNeeded: number;
}

interface EvaluateDayLimitOptions {
	total: number | null;
	min?: number;
	max?: number;
	dayFinished: boolean;
}

// Minimums and maximums work differently. Going over a maximum is broken
// right away. Being under a minimum is only broken once the day is finished;
// while the day is still being planned it just "needs more".
export function evaluateDayLimit({
	total,
	min,
	max,
	dayFinished,
}: EvaluateDayLimitOptions): DayLimitResult {
	if (total === null || !Number.isFinite(total) || total < 0) {
		return { status: "incomplete", percentage: null, stillNeeded: 0 };
	}

	const stillNeeded = min !== undefined ? Math.max(0, min - total) : 0;

	if (max !== undefined && total > max) {
		const { percentage } = evaluateLimit({ total, limit: max });
		return { status: "broken", percentage, stillNeeded };
	}

	if (min !== undefined && total < min) {
		const percentage = min === 0 ? 100 : (total / min) * 100;
		return {
			status: dayFinished ? "below-minimum" : "needs-more",
			percentage,
			stillNeeded,
		};
	}

	if (max !== undefined) {
		const { status, percentage } = evaluateLimit({ total, limit: max });
		return { status, percentage, stillNeeded };
	}

	// Only a minimum, and it is reached
	const percentage = min ? (total / min) * 100 : null;
	return { status: "safe", percentage, stillNeeded };
}
