import type { Clash } from "@/lib/clashes";

interface ClashWarningProps {
	clashes: Clash[];
}

export function ClashWarning({ clashes }: ClashWarningProps) {
	if (clashes.length === 0) {
		return null;
	}

	return (
		<div
			role="alert"
			className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900 sm:p-5 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
		>
			<h2 className="font-semibold">Conflicting limits</h2>

			<p className="mt-1 text-sm">
				These conditions cannot all be met at the same time. A dietitian needs
				to decide which limit to follow.
			</p>

			<ul className="mt-3 flex flex-col gap-3">
				{clashes.map((clash) => (
					<li key={`${clash.nutrient}-${clash.scope}`}>
						<p className="text-sm font-medium">
							{clash.minSetBy} and {clash.maxSetBy}
						</p>

						<p className="text-sm">{clash.message}</p>
					</li>
				))}
			</ul>
		</div>
	);
}
