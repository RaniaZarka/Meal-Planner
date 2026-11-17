import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type DayStatusStore = {
	// patientId -> snapshot of the meals when the day was saved.
	// If the meals change later, the day is no longer completed.
	savedDays: Record<string, string>;
	saveDay: (patientId: string, planSnapshot: string) => void;
};

export const useDayStatusStore = create<DayStatusStore>()(
	persist(
		(set) => ({
			savedDays: {},

			saveDay: (patientId, planSnapshot) => {
				set((state) => ({
					savedDays: { ...state.savedDays, [patientId]: planSnapshot },
				}));
			},
		}),
		{
			name: "clinical-meal-planner-day-status",
			storage: createJSONStorage(() => localStorage),
		},
	),
);
