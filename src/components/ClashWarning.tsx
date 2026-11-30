import { LimitOverrideEditor } from "@/components/LimitOverrideEditor";
import type { Clash } from "@/lib/clashes";
import { overrideKey } from "@/lib/patientLimits";
import { usePatientStore } from "@/stores/patientStore";

interface ClashWarningProps {
	clashes: Clash[];
	patientId: string;
}

export function ClashWarning({ clashes, patientId }: ClashWarningProps) {
	const patient = usePatientStore((state) => state.getPatient(patientId));
	const updatePatient = usePatientStore((state) => state.updatePatient);

	if (clashes.length === 0 || !patient) {
		return null;
	}

	function saveOverride(
		clash: Clash,
		min: number | undefined,
		max: number | undefined,
	) {
		updatePatient(patientId, {
			limitOverrides: {
				...patient?.limitOverrides,
				[overrideKey(clash.nutrient, clash.scope)]: { min, max },
			},
		});
	}

	return (
		<div
			role="alert"
			className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900 sm:p-5 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
		>
			<h2 className="font-semibold">Conflicting limits</h2>

			<p className="mt-1 text-sm">
				These conditions cannot all be met at the same time. Decide which limit
				to follow — it will be used everywhere this limit matters.
			</p>

			<ul className="mt-3 flex flex-col gap-4">
				{clashes.map((clash) => (
					<ClashRow
						key={`${clash.nutrient}-${clash.scope}`}
						clash={clash}
						onSave={(min, max) => saveOverride(clash, min, max)}
					/>
				))}
			</ul>
		</div>
	);
}

function ClashRow({
	clash,
	onSave,
}: {
	clash: Clash;
	onSave: (min: number | undefined, max: number | undefined) => void;
}) {
	return (
		<li className="rounded-lg border border-amber-300 bg-white/60 p-3 dark:bg-black/20">
			<p className="text-sm font-medium">
				{clash.minSetBy} and {clash.maxSetBy}
			</p>
			<p className="text-sm">{clash.message}</p>

			<LimitOverrideEditor
				unit={clash.unit}
				initialMin={clash.min}
				initialMax={clash.max}
				onSave={onSave}
			/>

			<p className="mt-1 text-xs text-amber-800">
				Clear a field to drop that requirement entirely.
			</p>
		</li>
	);
}
