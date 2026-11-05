import type { Patient } from "@/data/patients";

type PatientWithLegacyName = Pick<Patient, "firstName" | "lastName"> & {
	name?: string;
};

export function getPatientFullName(patient: PatientWithLegacyName): string {
	const fullName = [patient.firstName, patient.lastName]
		.filter(Boolean)
		.join(" ")
		.trim();

	return fullName || patient.name || "Unnamed Patient";
}
