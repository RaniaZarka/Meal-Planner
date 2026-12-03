import {
	pickPlainFoods,
	plainFoodScore,
	startsWithSearchedFood,
} from "./foodSearch";

let passed = 0;
let failed = 0;
function check(name: string, condition: boolean) {
	if (condition) {
		console.log(`PASS: ${name}`);
		passed++;
	} else {
		console.error(`FAIL: ${name}`);
		failed++;
	}
}

const food = (
	description: string,
	foodCategory = "",
	dataType = "SR Legacy",
) => ({
	description,
	foodCategory,
	dataType,
});

// Rule 1: name starts with the searched food
check(
	"chicken keeps 'Chicken, breast'",
	startsWithSearchedFood(
		food("Chicken, broilers or fryers, breast, raw"),
		"chicken",
	),
);
check(
	"chicken drops 'Soup, chicken noodle'",
	!startsWithSearchedFood(food("Soup, chicken noodle"), "chicken"),
);
check(
	"apple keeps plural 'Apples, raw'",
	startsWithSearchedFood(food("Apples, raw, gala, with skin"), "apple"),
);
check(
	"green apple keeps 'Apples, raw, granny smith'",
	startsWithSearchedFood(
		food("Apples, raw, granny smith, with skin"),
		"green apple",
	),
);
check(
	"tomato keeps 'Tomatoes, red, raw'",
	startsWithSearchedFood(food("Tomatoes, red, ripe, raw"), "tomato"),
);
check(
	"strawberry keeps 'Strawberries, raw'",
	startsWithSearchedFood(food("Strawberries, raw"), "strawberry"),
);
check(
	"apple drops 'Rose-apples, raw' (a different fruit)",
	!startsWithSearchedFood(food("Rose-apples, raw"), "apple"),
);
check(
	"sweet potato keeps 'Sweet potato, raw'",
	startsWithSearchedFood(food("Sweet potato, raw, unprepared"), "sweet potato"),
);
check(
	"water keeps 'Beverages, water, tap, drinking'",
	startsWithSearchedFood(food("Beverages, water, tap, drinking"), "water"),
);
check(
	"tap water keeps 'Beverages, water, tap, drinking'",
	startsWithSearchedFood(food("Beverages, water, tap, drinking"), "tap water"),
);
check(
	"salmon keeps 'Fish, salmon, Atlantic, raw'",
	startsWithSearchedFood(food("Fish, salmon, Atlantic, wild, raw"), "salmon"),
);
check(
	"almond keeps 'Nuts, almonds'",
	startsWithSearchedFood(food("Nuts, almonds"), "almond"),
);
check(
	"fish still keeps 'Fish, salmon'",
	startsWithSearchedFood(food("Fish, salmon, Atlantic, wild, raw"), "fish"),
);
check(
	"water drops coffee 'Beverages, coffee, prepared with tap water'",
	!startsWithSearchedFood(
		food("Beverages, coffee, brewed, prepared with tap water"),
		"water",
	),
);
check(
	"apple drops 'Pie, apple'",
	!startsWithSearchedFood(food("Pie, apple, commercially prepared"), "apple"),
);

// Rule 3: plain foods score higher
check(
	"raw breast beats breaded frozen",
	plainFoodScore(food("Chicken, breast, raw"), "chicken") >
		plainFoodScore(food("Chicken, breaded, frozen, heated"), "chicken"),
);
check(
	"'chicken breast' ranks breast above thigh",
	plainFoodScore(food("Chicken, breast, meat only, raw"), "chicken breast") >
		plainFoodScore(food("Chicken, thigh, meat only, raw"), "chicken breast"),
);

// Rules 1-3 together
const results = pickPlainFoods(
	[
		food("Soup, chicken noodle", "Soups, Sauces, and Gravies"),
		food("Fast foods, chicken nuggets", "Fast Foods"),
		food("Chicken, breaded, frozen, heated", "Poultry Products"),
		food("Chicken, breast, meat only, raw", "Poultry Products", "Foundation"),
		food("Chicken, drumstick, meat only, cooked, roasted", "Poultry Products"),
	],
	"chicken",
).map((item) => item.description);

check("mixed dishes removed", results.length === 3);
check("plainest first", results[0] === "Chicken, breast, meat only, raw");
check(
	"processed last",
	results[results.length - 1] === "Chicken, breaded, frozen, heated",
);
const breadResults = pickPlainFoods(
	[
		food("Bread, whole-wheat, commercially prepared", "Baked Products"),
		food("Bread, rye", "Baked Products"),
		food("Cake, pound, commercially prepared", "Baked Products"),
		food("Fast foods, chicken, breaded and fried", "Fast Foods"),
	],
	"bread",
).map((item) => item.description);

check("bread keeps breads from Baked Products", breadResults.length === 2);
check(
	"bread drops cake",
	!breadResults.includes("Cake, pound, commercially prepared"),
);

check(
	"unusual search still returns results",
	pickPlainFoods([food("Tofu, raw, firm", "Legumes")], "bean curd").length ===
		1,
);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
