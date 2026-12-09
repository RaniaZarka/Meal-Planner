import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Breadcrumb } from "@/components/Breadcrumb";
import { FoodWarnings } from "@/components/FoodWarnings";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { getFoodDetails } from "@/lib/api";
import { getNutrientAmount } from "@/lib/dayReview";
import { NUTRIENT_IDS } from "@/lib/nutrientIds";
import { getPatientLimits, type Nutrient } from "@/lib/patientLimits";
import { useMealStore } from "@/stores/mealStore";
import { usePatientStore } from "@/stores/patientStore";

export const Route = createFileRoute(
	"/patients/$patientId/meals/$mealId/food/$foodId",
)({
	component: FoodCheckPage,
});

function FoodCheckPage() {
	const { patientId, mealId, foodId } = Route.useParams();
	const navigate = useNavigate();

	const patient = usePatientStore((state) => state.getPatient(patientId));
	const { addFood, getFoods } = useMealStore();
	const mealFoods = getFoods(patientId, mealId);

	const existingEntry = mealFoods.find(
		(entry) => entry.fdcId === Number(foodId),
	);
	const portions = existingEntry?.portions ?? 1;

	const foodQuery = useQuery({
		queryKey: ["foodDetails", Number(foodId)],
		queryFn: () => getFoodDetails(Number(foodId)),
	});

	if (!patient) {
		return (
			<div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground shadow-sm">
				Patient not found.
			</div>
		);
	}

	if (foodQuery.isLoading) {
		return (
			<div className="rounded-xl border border-border bg-card p-6 shadow-sm">
				<LoadingSpinner label="Loading food details..." />
			</div>
		);
	}

	if (foodQuery.isError || !foodQuery.data) {
		return (
			<div
				role="alert"
				className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive"
			>
				Couldn't load this food. Try again.
			</div>
		);
	}

	const food = foodQuery.data;
	const trackedNutrients = Array.from(
		new Set(getPatientLimits(patient).limits.map((limit) => limit.nutrient)),
	).filter((nutrient): nutrient is Nutrient => NUTRIENT_IDS[nutrient] > 0);

	const nutrientRows = trackedNutrients.map((nutrient) => {
		const amount = getNutrientAmount(food, nutrient);

		return {
			nutrient,
			amount: amount === undefined ? null : amount * portions,
		};
	});

	const handleAddToMeal = (acceptedWarnings: string[]) => {
		addFood(patientId, mealId, food, acceptedWarnings);
		navigate({
			to: "/patients/$patientId/meals/$mealId",
			params: { patientId, mealId },
		});
	};

	return (
		<div className="w-full">
			<Breadcrumb
				items={[
					{ label: "Home page", link: { to: "/" } },
					{
						label: "Patient Profile",
						link: { to: "/patients/$patientId", params: { patientId } },
					},
					{
						label: "Meal Plan",
						link: {
							to: "/patients/$patientId/meals/$mealId",
							params: { patientId, mealId },
						},
					},
					{ label: "Food Details" },
				]}
			/>

			<div className="mt-5">
				<p className="text-sm font-medium text-muted-foreground">
					Food details
				</p>
				<h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">
					Food Check
				</h1>
			</div>

			<p className="mt-2 text-muted-foreground">
				{food.description} — nutrients for {portions * 100} g
			</p>

			<div className="mt-6 flex flex-col gap-4">
				<ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card px-4 shadow-sm">
					{nutrientRows.map(({ nutrient, amount }) => (
						<li
							key={nutrient}
							className="flex items-center justify-between gap-2 py-3 text-sm"
						>
							<span className="font-medium capitalize text-foreground">
								{nutrient}
							</span>
							<span className="text-muted-foreground">
								{amount === null ? "No data" : amount.toFixed(0)}
							</span>
						</li>
					))}
				</ul>

				<FoodWarnings
					patientId={patientId}
					mealId={mealId}
					food={food}
					isInMeal={Boolean(existingEntry)}
					renderActions={(warnings, isLoading) => {
						const hasWarnings = warnings.length > 0;
						const backLabel = existingEntry
							? "Back"
							: hasWarnings
								? "Pick another food"
								: "Cancel";

						return (
							<div className="flex flex-wrap gap-3">
								{!existingEntry && (
									<Button
										disabled={isLoading}
										onClick={() => handleAddToMeal(warnings)}
									>
										{isLoading ? (
											<LoadingSpinner
												label="Checking..."
												className="text-primary-foreground"
											/>
										) : hasWarnings ? (
											"Add anyway"
										) : (
											"Add to meal"
										)}
									</Button>
								)}

								<Link
									to="/patients/$patientId/meals/$mealId"
									params={{ patientId, mealId }}
									className="inline-flex items-center rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
								>
									{backLabel}
								</Link>
							</div>
						);
					}}
				/>
			</div>
		</div>
	);
}
