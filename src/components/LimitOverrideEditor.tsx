import { useId, useState } from "react";
import { validateLimitOverride } from "@/lib/limitOverrideValidation";

interface LimitOverrideEditorProps {
	unit: string;
	initialMin?: number;
	initialMax?: number;
	onSave: (min: number | undefined, max: number | undefined) => void;
	onCancel?: () => void;
}

// Two number inputs (min/max) plus Save, used wherever a dietitian sets or
// edits the limit to follow for a nutrient. Clearing a field drops that
// side of the requirement entirely. The rules live in the Zod schema in
// limitOverrideValidation.ts.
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
	// Stable ids, so each box stays linked to its label and error
	const idBase = useId();

	// Checked while typing, so the message shows right away
	const result = validateLimitOverride({ min, max });
	const errors = result.success ? {} : result.errors;

	const minError = errors.min ?? errors.range;
	const maxError = errors.max ?? errors.range;
	const errorId = `error-${idBase}`;
	const messages = [...new Set([errors.min, errors.max, errors.range])].filter(
		Boolean,
	);

	const inputClass = (hasError: boolean) =>
		`mt-1 h-8 w-24 rounded-md border bg-background px-2 text-sm text-foreground ${
			hasError ? "border-destructive" : "border-input"
		}`;

	const parsedMin = min.trim() === "" ? undefined : Number(min);
	const parsedMax = max.trim() === "" ? undefined : Number(max);

	// When both are set, the min has to be less than the max
	const minNotBelowMax =
		parsedMin !== undefined &&
		parsedMax !== undefined &&
		Number.isFinite(parsedMin) &&
		Number.isFinite(parsedMax) &&
		parsedMin >= parsedMax;
	const errorId = `error-${idBase}`;
	const inputClass = `mt-1 h-8 w-24 rounded-md border bg-background px-2 text-sm text-foreground ${
		minNotBelowMax ? "border-destructive" : "border-input"
	}`;

	return (
		<div className="mt-2 flex flex-wrap items-end gap-3">
			<div>
				<label className="block text-xs font-medium" htmlFor={`min-${idBase}`}>
					Min to follow ({unit})
				</label>
				<input
					id={`min-${idBase}`}
					type="number"
					min="0"
					value={min}
					onChange={(event) => setMin(event.target.value)}
					placeholder="None"
					aria-invalid={Boolean(minError)}
					aria-describedby={minError ? errorId : undefined}
					className={inputClass(Boolean(minError))}
				/>
			</div>

			<div>
				<label className="block text-xs font-medium" htmlFor={`max-${idBase}`}>
					Max to follow ({unit})
				</label>
				<input
					id={`max-${idBase}`}
					type="number"
					min="0"
					value={max}
					onChange={(event) => setMax(event.target.value)}
					placeholder="None"
					aria-invalid={Boolean(maxError)}
					aria-describedby={maxError ? errorId : undefined}
					className={inputClass(Boolean(maxError))}
				/>
			</div>

			<button
				type="button"
				disabled={!result.success}
				onClick={() => {
					if (!result.success) return;
					onSave(result.data.min, result.data.max);
				}}
				className="h-8 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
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

			{messages.length > 0 && (
				<div
					id={errorId}
					role="alert"
					className="w-full text-xs font-medium text-destructive"
				>
					{messages.map((message) => (
						<p key={message}>{message}</p>
					))}
				</div>
			)}
		</div>
	);
}
