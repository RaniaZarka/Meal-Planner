import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type SignOff = {
	signedAt: string; // ISO date
	// Snapshot of the meals that were signed, so a later change can be detected
	planSnapshot: string;
};

type SignOffStore = {
	// patientId -> the last sign-off for that patient
	signOffs: Record<string, SignOff>;
	signOff: (patientId: string, planSnapshot: string) => void;
};

export const useSignOffStore = create<SignOffStore>()(
	persist(
		(set) => ({
			signOffs: {},

			signOff: (patientId, planSnapshot) => {
				set((state) => ({
					signOffs: {
						...state.signOffs,
						[patientId]: {
							signedAt: new Date().toISOString(),
							planSnapshot,
						},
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
