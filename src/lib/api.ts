import { pickPlainFoods } from "./foodSearch";

const BASE_URL = "https://api.nal.usda.gov/fdc/v1";

const API_KEY = import.meta.env.VITE_USDA_API_KEY;

// Basic type for a food returned by the API
export interface Food {
	fdcId: number;
	description: string;
	dataType?: string;
	brandOwner?: string;
	ingredients?: string;
	// Only on the food details endpoint (search returns a plain string)
	foodCategory?: { description?: string };
	foodNutrients?: FoodNutrient[];
}

export interface FoodNutrient {
	nutrient?: {
		id: number;
		name: string;
		number: string;
		rank?: number;
		unitName: string;
	};
	amount?: number;
}

// USDA splits foods into these categories. "Branded" is commercial products
// (e.g. "Simply Apple Juice", "Annie's Apple Snack Mix") and is what floods
// a search like "apples" with 1000+ irrelevant results. Excluding it by
// default keeps results to the plain, generic foods a meal is built from.
const GENERIC_DATA_TYPES = ["Foundation", "SR Legacy"];

// How many results to show, and how many to ask USDA for so there are
// still enough left after the filters below remove some
// (baby food, mixed dishes, other main foods and duplicate names)
// 200 is the most USDA allows per request.
const RESULT_LIMIT = 100;
const FETCH_SIZE = 200;

// The search endpoint lists nutrients in a flat format,
// different from the food details endpoint
interface SearchFood extends Omit<Food, "foodNutrients" | "foodCategory"> {
	foodCategory?: string;
	foodNutrients?: unknown[];
}

// Baby food and infant formula don't fit adult patient meals
const isBabyFood = (food: SearchFood) =>
	/baby\s*food|babyfood|infant formula/i.test(
		`${food.description} ${food.foodCategory ?? ""}`,
	);

// Foods with missing nutrient data are NOT hidden here. The meal planner
// warns about them when the dietitian clicks Add, and lets them decide.

// Search for foods by name
export async function searchFoods(
	query: string,
	dataTypes: string[] = GENERIC_DATA_TYPES,
): Promise<Food[]> {
	if (!API_KEY) {
		throw new Error("FoodData Central API key is missing.");
	}

	const params = new URLSearchParams({
		api_key: API_KEY,
		query,
		pageSize: String(FETCH_SIZE),
	});

	for (const dataType of dataTypes) {
		params.append("dataType", dataType);
	}

	const response = await fetch(`${BASE_URL}/foods/search?${params}`);

	if (!response.ok) {
		throw new Error(`Food search failed: ${response.status}`);
	}

	const data = await response.json();
	const foods = (data.foods ?? []) as SearchFood[];

	// Keep the first food with each name (Foundation and SR Legacy
	// sometimes list the same food twice)
	const seenNames = new Set<string>();

	// Plain foods only, plainest first (see foodSearch.ts)
	return pickPlainFoods(
		foods.filter((food) => !isBabyFood(food)),
		query,
	)
		.filter((food) => {
			const name = food.description.trim().toLowerCase();
			if (seenNames.has(name)) return false;
			seenNames.add(name);
			return true;
		})
		.slice(0, RESULT_LIMIT)
		.map(
			({
				foodNutrients: _searchNutrients,
				foodCategory: _searchCategory,
				...food
			}) => food,
		);
}

// Retrieve details for a specific food
export async function getFoodDetails(fdcId: number): Promise<Food> {
	if (!API_KEY) {
		throw new Error("FoodData Central API key is missing.");
	}

	const params = new URLSearchParams({
		api_key: API_KEY,
	});

	const response = await fetch(`${BASE_URL}/food/${fdcId}?${params}`);

	if (!response.ok) {
		throw new Error(`Food details failed: ${response.status}`);
	}

	return (await response.json()) as Food;
}

// Dog CEO API — free, no API key needed
// Docs: https://dog.ceo/dog-api/

// interface DogApiResponse {
// 	message: string;
// 	status: string;
// }

/**
 * Fetches a random dog image URL from the Dog CEO API.
 *
 * The API returns a JSON object like `{ message: "https://...jpg", status: "success" }`.
 * This function unwraps that and gives you just the image URL as a string.
 *
 * Use this with TanStack Query's `useQuery` hook in your components:
 *
 * ```ts
 * const { data: imageUrl } = useQuery({
 *   queryKey: ["randomDog"],
 *   queryFn: fetchRandomDog,
 * });
 * ```
 */
/* export async function fetchRandomDog(): Promise<string> {
	const res = await fetch("https://dog.ceo/api/breeds/image/random");
	if (!res.ok) throw new Error(`API error: ${res.status}`);
	const data: DogApiResponse = await res.json();
	return data.message;
} */
