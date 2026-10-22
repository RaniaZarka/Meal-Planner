import { Badge } from "@/components/ui/badge";

export type Status = "safe" | "close" | "broken" | "not-tracked";

const statusStyles: Record<Status, { label: string; colours: string }> = {
	safe: { label: "Safe", colours: "bg-success text-success-foreground" },
	close: { label: "Close", colours: "bg-warning text-warning-foreground" },
	broken: { label: "Broken", colours: "bg-destructive/10 text-destructive" },
	"not-tracked": {
		label: "Not tracked",
		colours: "bg-secondary text-muted-foreground",
	},
};

type StatusBadgeProps = {
	status: Status;
	percent?: number;
	className?: string;
};

export const StatusBadge = ({
	status,
	percent,
	className,
}: StatusBadgeProps) => {
	const { label, colours } = statusStyles[status];
	const showPercent = status !== "not-tracked" && percent !== undefined;

	return (
		<Badge variant="secondary" className={`${colours} ${className ?? ""}`}>
			{label}
			{showPercent && ` · ${Math.round(percent)}%`}
		</Badge>
	);
};
