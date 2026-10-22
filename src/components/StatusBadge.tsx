import { Badge } from "@/components/ui/badge";

export type Status = "safe" | "close" | "broken" | "not-tracked";

const statusStyles: Record<
	Status,
	{ label: string; variant: "secondary" | "outline" | "destructive" | "ghost" }
> = {
	safe: { label: "Safe", variant: "secondary" },
	close: { label: "Close", variant: "outline" },
	broken: { label: "Broken", variant: "destructive" },
	"not-tracked": { label: "Not tracked", variant: "ghost" },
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
	const { label, variant } = statusStyles[status];
	const showPercent = status !== "not-tracked" && percent !== undefined;

	return (
		<Badge variant={variant} className={className}>
			{label}
			{showPercent && ` · ${Math.round(percent)}%`}
		</Badge>
	);
};
