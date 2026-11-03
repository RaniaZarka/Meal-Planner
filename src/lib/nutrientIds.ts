import type { Nutrient } from "./patientLimits";

// USDA FoodData Central's nutrient IDs, mapped to this app's Nutrient keys.
export const NUTRIENT_IDS: Record<Nutrient, number> = {
	carbs: 1005,
	fiber: 1079,
	sodium: 1093,
	protein: 1003,
	potassium: 1092,
	phosphorus: 1091,
	calcium: 1087,
	energy: 1008,
	fluid: -1, // USDA has no fluid nutrient; always shown as "Not tracked".
};
