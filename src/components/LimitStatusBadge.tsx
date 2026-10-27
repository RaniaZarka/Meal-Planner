import { Badge } from "@/components/ui/badge";
export type LimitStatus =
	| "safe"
	| "close"
	| "broken"
	| "not-tracked"
	| "incomplete";
interface LimitStatusBadgeProps {
	status: LimitStatus;
	percentage?: number | null;
}
const statusStyles: Record<LimitStatus, string> = {
	safe: "border-green-200 bg-green-100 text-green-800",
	close: "border-amber-200 bg-amber-100 text-amber-800",
	broken: "border-red-200 bg-red-100 text-red-800",
	"not-tracked": "border-gray-200 bg-gray-100 text-gray-600",
	incomplete: "border-orange-200 bg-orange-100 text-orange-800",
};
const statusLabels: Record<LimitStatus, string> = {
	safe: "Safe",
	close: "Close",
	broken: "Broken",
	"not-tracked": "Not tracked",
	incomplete: "Incomplete",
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
	const label = showPercentage
		? `${statusLabels[status]} · ${Math.round(percentage)}%`
		: statusLabels[status];
	return (
		<Badge
			variant="outline"
			className={statusStyles[status]}
			aria-label={label}
		>
			{" "}
			{label}{" "}
		</Badge>
	);
}
