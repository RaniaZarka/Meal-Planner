import { dietaryConstraints } from "./constraints";

interface AllergyRule {
	display_name: string;
	exclude_terms: string[];
}

const allergyRules: Record<string, AllergyRule> = dietaryConstraints.allergies;

export interface AllergyFlag {
	key: string;
	label: string;
	matchedTerm: string;
}

// Turns a patient's allergy label (from the new patient form) into a key
// from constraints.ts. Accepts the keys themselves too.
function toAllergyKey(text: string): string | undefined {
	const value = text.trim().toLowerCase();

	if (value in allergyRules) {
		return value;
	}
	if (/milk|dairy/.test(value)) {
		return "lactose";
	}
	if (/wheat|gluten/.test(value)) {
		return "gluten";
	}
	if (/tree.?nut/.test(value)) {
		return "tree_nut";
	}
	return undefined;
}

function toLabel(key: string): string {
	return key
		.split("_")
		.map((word) => word[0].toUpperCase() + word.slice(1))
		.join(" ");
}

// Checks a food's name and ingredient list against the patient's allergies,
// using the word lists in constraints.ts. A food with no ingredient list
// can still be flagged by its name, but the caller should also show a
// "No ingredient list" note since the check is incomplete.
export function checkFoodAllergies(
	food: { description: string; ingredients?: string },
	patientAllergies: string[],
): AllergyFlag[] {
	const text = `${food.description} ${food.ingredients ?? ""}`.toLowerCase();
	const flags: AllergyFlag[] = [];
	const seen = new Set<string>();

	const name = food.description.trim().toLowerCase();

	for (const allergyText of patientAllergies) {
		const key = toAllergyKey(allergyText);
		const rule = key ? allergyRules[key] : undefined;

		if (!key || !rule || seen.has(key)) {
			continue;
		}

		// USDA names almost every generic fish entry "Fish, <species>, ...",
		// so this catches species constraints.ts's word list doesn't name
		// (for example pollock, catfish), without listing every one by hand.
		const startsWithFish = key === "fish" && name.startsWith("fish");

		const matchedTerm =
			rule.exclude_terms.find((term) => text.includes(term.toLowerCase())) ??
			(startsWithFish ? "fish" : undefined);

		if (matchedTerm) {
			seen.add(key);
			flags.push({ key, label: toLabel(key), matchedTerm });
		}
	}

	return flags;
}
