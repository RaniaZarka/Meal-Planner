import type { LimitStatus } from "./LimitStatusBadge";

interface LimitProgressBarProps {
	percentage: number | null;
	status: LimitStatus;
	label?: string;
}
const barStyles: Record<LimitStatus, string> = {
	safe: "bg-green-500",
	close: "bg-amber-500",
	broken: "bg-red-500",
	"not-tracked": "bg-gray-300",
	incomplete: "bg-orange-400",
};
export function LimitProgressBar({
	percentage,
	status,
	label = "Nutrient limit usage",
}: LimitProgressBarProps) {
	const validPercentage =
		percentage !== null && Number.isFinite(percentage) && percentage >= 0;
	const width = validPercentage ? Math.min(percentage, 100) : 0;
	if (status === "not-tracked" || status === "incomplete" || !validPercentage) {
		return (
			<div className="space-y-1">
				{" "}
				<div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
					{" "}
					<div className="h-full w-full bg-gray-200" />{" "}
				</div>{" "}
				<p className="text-xs text-muted-foreground">
					{" "}
					{status === "not-tracked" ? "Not tracked" : "Data unavailable"}{" "}
				</p>{" "}
			</div>
		);
	}
	return (
		<div className="space-y-1">
			{" "}
			<div
				role="progressbar"
				aria-label={label}
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuenow={Math.min(percentage, 100)}
				aria-valuetext={`${percentage.toFixed(1)}% of limit used`}
				className="h-2 w-full overflow-hidden rounded-full bg-gray-100"
			>
				{" "}
				<div
					className={`h-full rounded-full transition-all ${barStyles[status]}`}
					style={{ width: `${width}%` }}
				/>{" "}
			</div>{" "}
			<p className="text-xs text-muted-foreground">
				{" "}
				{percentage.toFixed(1)}% of limit used{" "}
				{percentage > 100 ? " · Limit exceeded" : ""}{" "}
			</p>{" "}
		</div>
	);
}
