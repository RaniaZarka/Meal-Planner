import type { Patient } from "@/data/patients";

export function getPatientFullName(
	patient: Pick<Patient, "firstName" | "lastName">,
): string {
	return [patient.firstName, patient.lastName].filter(Boolean).join(" ").trim();
}
