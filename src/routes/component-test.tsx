import { createFileRoute } from "@tanstack/react-router";
import { LimitProgressBar } from "@/components/LimitProgressBar";
import { LimitStatusBadge } from "@/components/LimitStatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export const Route = createFileRoute("/component-test")({
	component: ComponentTestPage,
});
function ComponentTestPage() {
	const examples = [
		{ name: "Safe", status: "safe" as const, percentage: 65 },
		{ name: "Close", status: "close" as const, percentage: 93 },
		{ name: "Broken", status: "broken" as const, percentage: 105 },
		{ name: "Not tracked", status: "not-tracked" as const, percentage: null },
	];
	return (
		<main className="mx-auto w-full max-w-3xl p-4 sm:p-8">
			{" "}
			<h1 className="mb-2 text-2xl font-semibold">
				{" "}
				Status Badge & Progress Bar{" "}
			</h1>{" "}
			<p className="mb-6 text-sm text-muted-foreground">
				{" "}
				Task 6 component test using sample values, not real patient data.{" "}
			</p>{" "}
			<div className="grid gap-4 sm:grid-cols-2">
				{" "}
				{examples.map((example) => (
					<Card key={example.name}>
						{" "}
						<CardHeader>
							{" "}
							<CardTitle>{example.name}</CardTitle>{" "}
						</CardHeader>{" "}
						<CardContent className="space-y-4">
							{" "}
							<div>
								{" "}
								<p className="mb-2 text-sm text-muted-foreground">
									{" "}
									Status badge{" "}
								</p>{" "}
								<LimitStatusBadge
									status={example.status}
									percentage={example.percentage}
								/>{" "}
							</div>{" "}
							<div>
								{" "}
								<p className="mb-2 text-sm text-muted-foreground">
									{" "}
									Progress bar{" "}
								</p>{" "}
								<LimitProgressBar
									status={example.status}
									percentage={example.percentage}
								/>{" "}
							</div>{" "}
						</CardContent>{" "}
					</Card>
				))}{" "}
			</div>{" "}
		</main>
	);
}
