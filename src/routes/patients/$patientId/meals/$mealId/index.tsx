import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import DayLimitsPanel from "@/components/DayLimitsPanel";
import { MealLimitsPanel } from "@/components/MealLimitsPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { checkFoodAllergies } from "@/lib/allergyCheck";
import { searchFoods } from "@/lib/api";
import { getPatientFullName } from "@/lib/patientName";
import { useDayStatusStore } from "@/stores/dayStatusStore";
import { useMealStore } from "@/stores/mealStore";
import { usePatientStore } from "@/stores/patientStore";

export const Route = createFileRoute("/patients/$patientId/meals/$mealId/")({
	component: MealBuilderPage,
});

const MIN_SEARCH_LENGTH = 2;
const DEBOUNCE_MS = 300;

const MEALS = [
	{ id: "breakfast", name: "Breakfast" },
	{ id: "lunch", name: "Lunch" },
	{ id: "dinner", name: "Dinner" },
] as const;

type MealId = (typeof MEALS)[number]["id"];

function MealBuilderPage() {
	const { patientId, mealId } = Route.useParams();

	const patient = usePatientStore((state) =>
		state.patients.find((item) => item.id === patientId),
	);
	const foodsByMeal = useMealStore((state) => state.foodsByMeal);
	const savedDay = useDayStatusStore((state) => state.savedDays[patientId]);
	const saveDay = useDayStatusStore((state) => state.saveDay);

	// The open meal comes from the URL
	const selectedMeal: MealId =
		mealId === "lunch" || mealId === "dinner" ? mealId : "breakfast";

	if (!patient) {
		return (
			<div className="w-full">
				<Link to="/" className="text-sm text-primary hover:underline">
					← Back to patients
				</Link>

				<div className="mt-5 rounded-xl border border-border bg-card p-8 shadow-sm">
					<h1 className="text-2xl font-bold text-foreground">
						Patient not found
					</h1>
				</div>
			</div>
		);
	}

	// Which foods and portions are in the day right now. If they change
	// after "Save day", the day is no longer completed.
	const planSnapshot = JSON.stringify(
		MEALS.map((meal) =>
			(foodsByMeal[`${patientId}:${meal.id}`] ?? []).map((entry) => [
				entry.fdcId,
				entry.portions,
			]),
		),
	);
	const hasFoods = MEALS.some(
		(meal) => (foodsByMeal[`${patientId}:${meal.id}`] ?? []).length > 0,
	);
	const isDayCompleted = savedDay === planSnapshot;

	return (
		<div className="w-full">
			{/* Breadcrumb */}
			<nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
				<Link to="/" className="hover:text-foreground hover:underline">
					Patients
				</Link>
				{" > "}
				<Link
					to="/patients/$patientId"
					params={{ patientId }}
					className="hover:text-foreground hover:underline"
				>
					Patient Profile
				</Link>
				{" > "}
				<span className="text-foreground">Meal Plan</span>
			</nav>

			{/* Patient bar */}
			<div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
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

			{/* Title */}
			<div className="mt-4">
				<h1 className="text-2xl font-bold tracking-tight text-foreground">
					Meal Planner
				</h1>
				<p className="mt-1 text-sm text-muted-foreground">
					{isDayCompleted ? "Day completed" : "Day not finished"}
				</p>
			</div>

			{/* Columns: day limits on the left, meals on the right */}
			<div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
				<DayLimitsPanel patientId={patientId} />

				<div className="space-y-3 lg:col-span-2">
					{MEALS.map((meal) => (
						<MealCard
							key={meal.id}
							patientId={patientId}
							allergies={patient.allergies}
							mealId={meal.id}
							mealName={meal.name}
							isOpen={selectedMeal === meal.id}
						/>
					))}

					<Button
						size="lg"
						className="h-11 w-full"
						disabled={!hasFoods || isDayCompleted}
						onClick={() => saveDay(patientId, planSnapshot)}
					>
						Save day
					</Button>
				</div>
			</div>
		</div>
	);
}

interface MealCardProps {
	patientId: string;
	allergies: string[];
	mealId: MealId;
	mealName: string;
	isOpen: boolean;
}

function MealCard({
	patientId,
	allergies,
	mealId,
	mealName,
	isOpen,
}: MealCardProps) {
	const navigate = useNavigate();

	const mealFoods = useMealStore((state) => state.getFoods(patientId, mealId));
	const addFood = useMealStore((state) => state.addFood);
	const removeFood = useMealStore((state) => state.removeFood);
	const updatePortions = useMealStore((state) => state.updatePortions);

	// Each meal has its own search box
	const [searchTerm, setSearchTerm] = useState("");
	const [debouncedTerm, setDebouncedTerm] = useState("");

	useEffect(() => {
		const timeoutId = setTimeout(() => {
			setDebouncedTerm(searchTerm.trim());
		}, DEBOUNCE_MS);

		return () => clearTimeout(timeoutId);
	}, [searchTerm]);

	const isSearchable = debouncedTerm.length >= MIN_SEARCH_LENGTH;

	const {
		data: foods,
		isFetching,
		isError,
	} = useQuery({
		queryKey: ["foodSearch", debouncedTerm],
		queryFn: () => searchFoods(debouncedTerm),
		enabled: isSearchable,
	});

	const contentId = `meal-content-${mealId}`;

	return (
		<section className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm">
			{/* Header: opens this meal */}
			<Link
				to="/patients/$patientId/meals/$mealId"
				params={{ patientId, mealId }}
				aria-expanded={isOpen}
				aria-controls={contentId}
				className="flex w-full items-center justify-between gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			>
				<span className="flex items-center gap-1.5">
					{isOpen ? (
						<ChevronDown className="size-4" aria-hidden="true" />
					) : (
						<ChevronRight className="size-4" aria-hidden="true" />
					)}
					<span className="text-lg font-semibold text-foreground">
						{mealName}
					</span>
				</span>

				<Badge variant="secondary">
					{mealFoods.length} {mealFoods.length === 1 ? "food" : "foods"}
				</Badge>
			</Link>

			<p className="text-xs text-muted-foreground">A portion is 100 g</p>

			{/* Search food */}
			<div className="relative">
				<Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
				<Input
					value={searchTerm}
					onChange={(event) => setSearchTerm(event.target.value)}
					placeholder="Search food"
					className="h-9 pl-8"
					aria-label={`Search food for ${mealName.toLowerCase()}`}
				/>
			</div>

			{/* Search status */}
			{searchTerm.length > 0 && !isSearchable && (
				<p className="text-sm text-muted-foreground">Keep typing…</p>
			)}
			{isSearchable && isFetching && (
				<p className="text-sm text-muted-foreground">Searching…</p>
			)}
			{isSearchable && isError && (
				<p className="text-sm text-destructive">
					Couldn't search foods. Try again.
				</p>
			)}
			{isSearchable && !isFetching && !isError && foods?.length === 0 && (
				<p className="text-sm text-muted-foreground">No foods found.</p>
			)}

			{/* Search results */}
			{isSearchable && foods && foods.length > 0 && (
				<ul className="flex max-h-72 flex-col gap-1.5 overflow-y-auto">
					{foods.map((food) => {
						const allergyFlags = checkFoodAllergies(food, allergies);
						const noIngredientList = allergies.length > 0 && !food.ingredients;

						return (
							<li
								key={food.fdcId}
								className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2 hover:bg-muted/40"
							>
								<Link
									to="/patients/$patientId/meals/$mealId/food/$foodId"
									params={{
										patientId,
										mealId,
										foodId: String(food.fdcId),
									}}
									className="min-w-0"
								>
									<p className="truncate text-sm font-medium hover:underline">
										{food.description}
									</p>

									<div className="mt-1 flex flex-wrap items-center gap-1">
										{allergyFlags.map((flag) => (
											<Badge key={flag.key} variant="destructive">
												⚠ {flag.label}
											</Badge>
										))}
										{allergyFlags.length === 0 && noIngredientList && (
											<span className="text-xs text-muted-foreground">
												No ingredient list
											</span>
										)}
									</div>
								</Link>

								<Button
									size="sm"
									variant="outline"
									onClick={() => {
										addFood(patientId, mealId, food);
										setSearchTerm("");
										// Open this meal so the new food is visible
										navigate({
											to: "/patients/$patientId/meals/$mealId",
											params: { patientId, mealId },
										});
									}}
								>
									Add
								</Button>
							</li>
						);
					})}
				</ul>
			)}

			{isOpen && (
				<div id={contentId} className="space-y-3">
					{/* Foods in this meal */}
					{mealFoods.length > 0 && (
						<ul className="space-y-1">
							{mealFoods.map((entry) => (
								<li
									key={entry.id}
									className="flex flex-wrap items-center justify-between gap-2 py-1.5"
								>
									<div className="min-w-0 flex-1">
										<Link
											to="/patients/$patientId/meals/$mealId/food/$foodId"
											params={{
												patientId,
												mealId,
												foodId: String(entry.fdcId),
											}}
											className="text-sm font-medium hover:underline"
										>
											{entry.description}
										</Link>

										{entry.acceptedWarnings &&
											entry.acceptedWarnings.length > 0 && (
												<div className="mt-1">
													<span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
														Accepted
													</span>
													<ul className="mt-1 list-disc pl-4 text-xs text-muted-foreground">
														{entry.acceptedWarnings.map((warning) => (
															<li key={warning}>{warning}</li>
														))}
													</ul>
												</div>
											)}
									</div>

									{/* Portions and remove */}
									<div className="flex items-center gap-1">
										<Button
											size="icon-xs"
											variant="outline"
											disabled={(entry.portions ?? 1) <= 0.25}
											aria-label={`Decrease portions of ${entry.description}`}
											onClick={() =>
												updatePortions(
													patientId,
													mealId,
													entry.id,
													(entry.portions ?? 1) - 0.25,
												)
											}
										>
											−
										</Button>

										<span className="min-w-9 text-center text-xs">
											×{entry.portions ?? 1}
										</span>

										<Button
											size="icon-xs"
											variant="outline"
											aria-label={`Increase portions of ${entry.description}`}
											onClick={() =>
												updatePortions(
													patientId,
													mealId,
													entry.id,
													(entry.portions ?? 1) + 0.25,
												)
											}
										>
											+
										</Button>

										<Button
											size="xs"
											variant="outline"
											className="ml-1"
											onClick={() => removeFood(patientId, mealId, entry.id)}
										>
											<X />
											Remove
										</Button>
									</div>
								</li>
							))}
						</ul>
					)}

					{/* Meal limits */}
					<MealLimitsPanel patientId={patientId} mealId={mealId} />
				</div>
			)}
		</section>
	);
}
