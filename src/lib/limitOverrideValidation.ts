import { z } from "zod";

// An empty box means "no limit on this side". Otherwise it must be a
// number that isn't negative.
const optionalAmount = (label: string) =>
	z
		.string()
		.trim()
		.transform((value) => (value === "" ? undefined : value))
		.pipe(
			z.coerce
				.number<string>({ error: `${label} must be a number.` })
				.min(0, `${label} can't be negative.`)
				.optional(),
		);

// Rules for the min/max a dietitian sets to resolve a limit clash
export const limitOverrideSchema = z
	.object({
		min: optionalAmount("Min"),
		max: optionalAmount("Max"),
	})
	.refine(
		({ min, max }) => min === undefined || max === undefined || min < max,
		{ message: "The min has to be less than the max.", path: ["range"] },
	);

export type LimitOverrideValues = z.input<typeof limitOverrideSchema>;
export type LimitOverrideData = z.output<typeof limitOverrideSchema>;

// One message for each box, plus "range" for the min < max rule
export type LimitOverrideErrors = Partial<
	Record<"min" | "max" | "range", string>
>;

export function validateLimitOverride(
	values: LimitOverrideValues,
):
	| { success: true; data: LimitOverrideData }
	| { success: false; errors: LimitOverrideErrors } {
	const result = limitOverrideSchema.safeParse(values);

	if (result.success) {
		return { success: true, data: result.data };
	}

	// Keep the first message for each box
	const errors: LimitOverrideErrors = {};
	for (const issue of result.error.issues) {
		const field = issue.path[0] as keyof LimitOverrideErrors;
		if (field && !errors[field]) {
			errors[field] = issue.message;
		}
	}
	return { success: false, errors };
}
