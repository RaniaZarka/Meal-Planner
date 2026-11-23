import { Badge } from "@/components/ui/badge";
import type { Patient } from "@/data/patients";
import { getPatientFullName } from "@/lib/patientName";

interface PatientBarProps {
	patient: Patient;
}

// Name, age, weight, conditions and allergies in one row.
// Used on the meal planner and patient day pages.
export function PatientBar({ patient }: PatientBarProps) {
	return (
		<div className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
			<div>
				<p className="text-base font-semibold text-foreground">
					{getPatientFullName(patient)}
				</p>
				{patient.age !== undefined && (
					<p className="text-xs text-muted-foreground">{patient.age} years</p>
				)}
			</div>

			<div>
				<p className="text-xs text-muted-foreground">Weight</p>
				<p className="text-sm font-medium text-foreground">
					{patient.weight} kg
				</p>
			</div>

			<div className="min-w-0 flex-1">
				<p className="text-xs text-muted-foreground">Conditions</p>
				<p className="text-sm font-medium text-foreground">
					{patient.conditions.length > 0
						? patient.conditions.join(", ")
						: "None"}
				</p>
			</div>

			<div>
				<p className="text-xs text-muted-foreground">Allergies</p>
				<div className="mt-0.5 flex flex-wrap gap-1">
					{patient.allergies.length > 0 ? (
						patient.allergies.map((allergy) => (
							<Badge key={allergy} variant="destructive">
								{allergy}
							</Badge>
						))
					) : (
						<span className="text-sm text-muted-foreground">None</span>
					)}
				</div>
			</div>
		</div>
	);
}
