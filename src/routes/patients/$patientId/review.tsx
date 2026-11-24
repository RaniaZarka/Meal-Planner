import { createFileRoute, Link } from "@tanstack/react-router";
import { Breadcrumb } from "@/components/Breadcrumb";
import { DayReview } from "@/components/DayReview";
import { getPatientFullName } from "@/lib/patientName";
import { usePatientStore } from "@/stores/patientStore";

export const Route = createFileRoute("/patients/$patientId/review")({
	component: DayReviewPage,
});

function DayReviewPage() {
	const { patientId } = Route.useParams();

	const patient = usePatientStore((state) =>
		state.patients.find((item) => item.id === patientId),
	);

	if (!patient) {
		return (
			<div className="w-full space-y-6">
				<h1 className="text-2xl font-bold">Patient not found</h1>
				<Link to="/" className="mt-4 inline-block text-sm hover:underline">
					← Back to patients
				</Link>
			</div>
		);
	}

	return (
		<div className="w-full space-y-6">
			<Breadcrumb
				items={[
					{ label: "Home page", link: { to: "/" } },
					{
						label: "Patient Profile",
						link: { to: "/patients/$patientId", params: { patientId } },
					},
					{
						label: "Patient Day",
						link: { to: "/patients/$patientId/day", params: { patientId } },
					},
					{ label: "Day Review" },
				]}
			/>

			<div>
				<h1 className="text-3xl font-bold tracking-tight text-foreground">
					Day review
				</h1>
				<p className="mt-2 text-sm text-muted-foreground">
					<span className="font-semibold text-primary">
						{getPatientFullName(patient)}
					</span>{" "}
					· where every limit ended up today
				</p>
			</div>

			<DayReview patient={patient} />
		</div>
	);
}
