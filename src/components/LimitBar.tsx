import type { Status } from "@/components/StatusBadge";

const barColours: Record<Status, string> = {
	safe: "bg-success-foreground",
	close: "bg-warning-foreground",
	broken: "bg-destructive",
	"not-tracked": "bg-transparent",
};

type LimitBarProps = {
	status: Status;
	percent?: number;
	className?: string;
};

export const LimitBar = ({ status, percent = 0, className }: LimitBarProps) => {
	const width = Math.min(Math.max(percent, 0), 100);

	return (
		<div
			className={`h-2 w-full overflow-hidden rounded-full bg-muted ${className ?? ""}`}
		>
			<div
				className={`h-full rounded-full ${barColours[status]}`}
				style={{ width: `${width}%` }}
			/>
		</div>
	);
};
