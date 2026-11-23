import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type DayStatusStore = {
	// patientId -> true once the dietitian clicked "Finish day"
	finishedDays: Record<string, boolean>;
	setDayFinished: (patientId: string, finished: boolean) => void;
};

export const useDayStatusStore = create<DayStatusStore>()(
	persist(
		(set) => ({
			finishedDays: {},

			setDayFinished: (patientId, finished) => {
				set((state) => ({
					finishedDays: { ...state.finishedDays, [patientId]: finished },
				}));
			},
		}),
		{
			name: "clinical-meal-planner-day-status",
			storage: createJSONStorage(() => localStorage),
		},
	),
);
