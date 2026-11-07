import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { Patient } from "../data/patients";
import { patients as samplePatients } from "../data/patients";

type NewPatient = Omit<Patient, "id">;
type PatientUpdates = Partial<Omit<Patient, "id">>;

type PatientStore = {
	patients: Patient[];

	addPatient: (patient: NewPatient) => Patient;

	getPatient: (id: string) => Patient | undefined;

	updatePatient: (id: string, updates: PatientUpdates) => void;

	deletePatient: (id: string) => void;
};

export const usePatientStore = create<PatientStore>()(
	persist(
		(set, get) => ({
			patients: samplePatients,

			addPatient: (patient) => {
				const newPatient: Patient = {
					...patient,
					id: crypto.randomUUID(),
				};

				set((state) => ({
					patients: [...state.patients, newPatient],
				}));

				return newPatient;
			},

			getPatient: (id) => get().patients.find((patient) => patient.id === id),

			updatePatient: (id, updates) => {
				set((state) => ({
					patients: state.patients.map((patient) =>
						patient.id === id ? { ...patient, ...updates } : patient,
					),
				}));
			},

			deletePatient: (id) => {
				set((state) => ({
					patients: state.patients.filter((patient) => patient.id !== id),
				}));
			},
		}),
		{
			name: "clinical-meal-planner-patients",

			storage: createJSONStorage(() => localStorage),

			partialize: (state) => ({
				patients: state.patients,
			}),
		},
	),
);
