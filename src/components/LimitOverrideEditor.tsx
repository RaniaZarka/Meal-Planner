import { useState } from "react";

interface LimitOverrideEditorProps {
	unit: string;
	initialMin?: number;
	initialMax?: number;
	onSave: (min: number | undefined, max: number | undefined) => void;
	onCancel?: () => void;
}

// Two number inputs (min/max) plus Save, used wherever a dietitian sets or
// edits the limit to follow for a nutrient. Clearing a field drops that
// side of the requirement entirely.
export function LimitOverrideEditor({
	unit,
	initialMin,
	initialMax,
	onSave,
	onCancel,
}: LimitOverrideEditorProps) {
	const [min, setMin] = useState(
		initialMin !== undefined ? String(initialMin) : "",
	);
	const [max, setMax] = useState(
		initialMax !== undefined ? String(initialMax) : "",
	);
	const idBase = `${unit}-${Math.random().toString(36).slice(2)}`;

	return (
		<div className="mt-2 flex flex-wrap items-end gap-3">
			<div>
				<label className="block text-xs font-medium" htmlFor={`min-${idBase}`}>
					Min to follow ({unit})
				</label>
				<input
					id={`min-${idBase}`}
					type="number"
					value={min}
					onChange={(event) => setMin(event.target.value)}
					placeholder="None"
					className="mt-1 h-8 w-24 rounded-md border border-input bg-background px-2 text-sm text-foreground"
				/>
			</div>

			<div>
				<label className="block text-xs font-medium" htmlFor={`max-${idBase}`}>
					Max to follow ({unit})
				</label>
				<input
					id={`max-${idBase}`}
					type="number"
					value={max}
					onChange={(event) => setMax(event.target.value)}
					placeholder="None"
					className="mt-1 h-8 w-24 rounded-md border border-input bg-background px-2 text-sm text-foreground"
				/>
			</div>

			<button
				type="button"
				onClick={() => {
					const parsedMin = min.trim() === "" ? undefined : Number(min);
					const parsedMax = max.trim() === "" ? undefined : Number(max);
					onSave(
						Number.isFinite(parsedMin) ? parsedMin : undefined,
						Number.isFinite(parsedMax) ? parsedMax : undefined,
					);
				}}
				className="h-8 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
			>
				Save
			</button>

			{onCancel && (
				<button
					type="button"
					onClick={onCancel}
					className="h-8 rounded-md border border-border px-3 text-xs font-medium text-foreground hover:bg-muted"
				>
					Cancel
				</button>
			)}
		</div>
	);
}
