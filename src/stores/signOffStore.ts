import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type SignOffStore = {
	// patientId -> date the plan was signed off (ISO string)
	signedOffAt: Record<string, string>;
	signOff: (patientId: string) => void;
};

export const useSignOffStore = create<SignOffStore>()(
	persist(
		(set) => ({
			signedOffAt: {},

			signOff: (patientId) => {
				set((state) => ({
					signedOffAt: {
						...state.signedOffAt,
						[patientId]: new Date().toISOString(),
					},
				}));
			},
		}),
		{
			name: "clinical-meal-planner-sign-offs",
			storage: createJSONStorage(() => localStorage),
		},
	),
);
