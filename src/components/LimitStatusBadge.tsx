import { Badge } from "@/components/ui/badge";
export type LimitStatus =
	| "safe"
	| "close"
	| "broken"
	| "not-tracked"
	| "incomplete"
	| "needs-more"
	| "below-minimum";
interface LimitStatusBadgeProps {
	status: LimitStatus;
	percentage?: number | null;
}
const statusStyles: Record<LimitStatus, string> = {
	safe: "border-green-200 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-200",
	close:
		"border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200",
	broken:
		"border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200",
	"not-tracked": "border-border bg-muted text-muted-foreground",
	incomplete:
		"border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-200",
	"needs-more":
		"border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-200",
	"below-minimum":
		"border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200",
};
const statusLabels: Record<LimitStatus, string> = {
	safe: "Safe",
	close: "Close",
	broken: "Exceed limit",
	"not-tracked": "Not tracked",
	incomplete: "Incomplete",
	"needs-more": "Needs more",
	"below-minimum": "Missing",
};
export function LimitStatusBadge({
	status,
	percentage,
}: LimitStatusBadgeProps) {
	const showPercentage =
		status !== "not-tracked" &&
		status !== "incomplete" &&
		percentage !== undefined &&
		percentage !== null &&
		Number.isFinite(percentage);

	// For "needs-more" and "below-minimum", percentage is how much of the
	// minimum has been reached. Show how much is still left to get there.
	const displayPercentage =
		showPercentage && (status === "needs-more" || status === "below-minimum")
			? 100 - (percentage as number)
			: percentage;

	const label = showPercentage
		? `${statusLabels[status]} · ${Math.round(displayPercentage as number)}%`
		: statusLabels[status];
	return (
		<Badge
			variant="outline"
			className={statusStyles[status]}
			aria-label={label}
		>
			{label}
		</Badge>
	);
}
