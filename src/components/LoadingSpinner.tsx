import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
	label: string;
	className?: string;
}

export function LoadingSpinner({ label, className }: LoadingSpinnerProps) {
	return (
		<span
			role="status"
			className={cn(
				"inline-flex items-center gap-2 text-sm text-muted-foreground",
				className,
			)}
		>
			<LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
			{label}
		</span>
	);
}
