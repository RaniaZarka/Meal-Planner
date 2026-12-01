// Rules that turn a USDA search into a short list of plain foods.
// USDA names start with the main food, then the details:
//   "Chicken, broilers or fryers, breast, meat only, raw"
//   "Apples, raw, gala, with skin"

export interface SearchResultFood {
	description: string;
	dataType?: string;
	foodCategory?: string;
}

// Categories of mixed dishes, sweets and restaurant food. Anything not on
// this list is kept, so a category we don't know about is never hidden.
// "Baked Products" is NOT here: USDA files all breads under it. Rule 1
// still keeps cakes and pies out of searches like "bread" or "apple".
const MIXED_FOOD_CATEGORIES = [
	"fast foods",
	"restaurant foods",
	"meals, entrees, and side dishes",
	"sweets",
	"snacks",
	"soups, sauces, and gravies",
	"baby foods",
];

// Words that mean the food is processed. These go lower in the list.
const PROCESSED_WORDS = [
	"frozen",
	"canned",
	"breaded",
	"battered",
	"fried",
	"sauce",
	"dehydrated",
	"powder",
	"mix",
	"prepared",
	"imitation",
	"sweetened",
	"sandwich",
	"nuggets",
];

// Singular form, so "apple" matches "Apples":
// apples -> apple, berries -> berry, tomatoes -> tomato, peaches -> peach
const stem = (word: string) => {
	const lower = word.toLowerCase();
	if (lower.endsWith("ies")) return `${lower.slice(0, -3)}y`;
	if (/(oes|ches|shes|sses|xes|zes)$/.test(lower)) return lower.slice(0, -2);
	if (lower.endsWith("s") && !lower.endsWith("ss")) return lower.slice(0, -1);
	return lower;
};

const queryWords = (query: string) =>
	query
		.toLowerCase()
		.split(/[^a-z]+/)
		.filter((word) => word.length >= 3);

// USDA puts some foods under a group word first, so the real food is the
// next part of the name: "Beverages, water, tap", "Fish, salmon, Atlantic",
// "Nuts, almonds", "Spices, cinnamon"
const GROUP_WORDS = [
	"beverages",
	"alcoholic beverage",
	"alcoholic beverages",
	"fish",
	"nuts",
	"seeds",
	"spices",
	"crustaceans",
	"mollusks",
	"cereals",
	"oil",
	"cheese",
	"game meat",
];

// First word of a part of the name ("Rose-apples" -> "rose")
const firstWordOf = (part: string | undefined) =>
	(part ?? "")
		.toLowerCase()
		.split(/[^a-z]+/)
		.filter(Boolean)[0];

export const isMixedFoodCategory = (food: SearchResultFood) =>
	MIXED_FOOD_CATEGORIES.includes((food.foodCategory ?? "").toLowerCase());

// Rule 1: the main food must be one of the searched words.
// "chicken" keeps "Chicken, breast" but drops "Soup, chicken noodle".
// "green apple" keeps "Apples, raw, granny smith" (matches "apple").
// "water" keeps "Beverages, water, tap" (group word, so the next part counts).
export function startsWithSearchedFood(
	food: SearchResultFood,
	query: string,
): boolean {
	const words = queryWords(query).map(stem);
	if (words.length === 0) return true;

	const parts = food.description.split(",").map((part) => part.trim());

	// The first word only, so "Rose-apples" or "Sugar-apples" (other fruits)
	// don't count as apples
	const mainWords = [firstWordOf(parts[0])];
	if (GROUP_WORDS.includes((parts[0] ?? "").toLowerCase())) {
		mainWords.push(firstWordOf(parts[1]));
	}

	return mainWords.some(
		(word) => word !== undefined && words.includes(stem(word)),
	);
}

// Rule 3: a higher score means a plainer food, shown higher in the list
export function plainFoodScore(food: SearchResultFood, query: string): number {
	const name = food.description.toLowerCase();
	const nameWords = name.split(/[^a-z]+/).filter(Boolean);
	let score = 0;

	if (nameWords.includes("raw")) score += 2;
	if (food.dataType === "Foundation") score += 1;

	// Extra searched words found in the name ("breast" in "chicken breast")
	for (const word of queryWords(query)) {
		if (nameWords.some((nameWord) => stem(nameWord) === stem(word))) {
			score += 1;
		}
	}

	// Processed foods go lower
	for (const word of PROCESSED_WORDS) {
		if (nameWords.includes(word)) score -= 2;
	}

	// Shorter names (fewer commas) are usually plainer
	score -= (name.match(/,/g)?.length ?? 0) * 0.5;

	return score;
}

// Applies rules 1-3. If rule 1 would leave nothing (an unusual search),
// it is skipped so the dietitian still gets results.
export function pickPlainFoods<T extends SearchResultFood>(
	foods: T[],
	query: string,
): T[] {
	const notMixed = foods.filter((food) => !isMixedFoodCategory(food));
	const startsWithQuery = notMixed.filter((food) =>
		startsWithSearchedFood(food, query),
	);
	const kept = startsWithQuery.length > 0 ? startsWithQuery : notMixed;

	// Sort by score, keeping USDA's order when scores are equal
	return kept
		.map((food, index) => ({
			food,
			index,
			score: plainFoodScore(food, query),
		}))
		.sort((a, b) => b.score - a.score || a.index - b.index)
		.map(({ food }) => food);
}
