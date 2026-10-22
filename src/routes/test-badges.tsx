import { createFileRoute } from "@tanstack/react-router";
import { LimitBar } from "@/components/LimitBar";
import { StatusBadge } from "@/components/StatusBadge";

export const Route = createFileRoute("/test-badges")({
	component: TestBadgesPage,
});

function TestBadgesPage() {
	return (
		<div className="flex max-w-sm flex-col gap-6 p-4">
			<h1 className="text-xl font-semibold">Badge and bar test</h1>
			<div className="flex flex-col gap-2">
				<StatusBadge status="safe" percent={65} />
				<LimitBar status="safe" percent={65} />
			</div>
			<div className="flex flex-col gap-2">
				<StatusBadge status="close" percent={93} />
				<LimitBar status="close" percent={93} />
			</div>
			<div className="flex flex-col gap-2">
				<StatusBadge status="broken" percent={105} />
				<LimitBar status="broken" percent={105} />
			</div>
			<div className="flex flex-col gap-2">
				<StatusBadge status="not-tracked" />
				<LimitBar status="not-tracked" />
			</div>
		</div>
	);
}
