import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import DayLimitsPanel from "@/components/DayLimitsPanel";
import { MealLimitsPanel } from "@/components/MealLimitsPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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

	// Get selected patient
	const patient = usePatientStore((state) =>
		state.patients.find((item) => item.id === patientId),
	);

	// Search state
	const [searchTerm, setSearchTerm] = useState("");
	const [debouncedTerm, setDebouncedTerm] = useState("");

	// Determine selected meal
	const selectedMeal: MealId =
		mealId === "lunch" || mealId === "dinner" ? mealId : "breakfast";

	// Zustand meal store
	const addFood = useMealStore((state) => state.addFood);
	const removeFood = useMealStore((state) => state.removeFood);
	const updatePortions = useMealStore((state) => state.updatePortions);
	// const getFoods = useMealStore((state) => state.getFoods);

	// Under-minimum limits only count as broken once the day is finished
	const dayFinished = useDayStatusStore(
		(state) => state.finishedDays[patientId] ?? false,
	);
	const setDayFinished = useDayStatusStore((state) => state.setDayFinished);

	// Subscribe to all meal-store updates
	const mealState = useMealStore();

	// Debounce USDA food search
	useEffect(() => {
		const timeoutId = setTimeout(() => {
			setDebouncedTerm(searchTerm.trim());
		}, DEBOUNCE_MS);

		return () => clearTimeout(timeoutId);
	}, [searchTerm]);

	const isSearchable = debouncedTerm.length >= MIN_SEARCH_LENGTH;

	// USDA search
	const {
		data: foods,
		isFetching,
		isError,
	} = useQuery({
		queryKey: ["foodSearch", debouncedTerm],
		queryFn: () => searchFoods(debouncedTerm),
		enabled: isSearchable,
	});

	// Patient not found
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

	return (
		<div className="w-full">
			{/* Back Navigation */}
			<Link
				to="/patients/$patientId"
				params={{ patientId }}
				className="text-sm font-medium text-primary hover:underline"
			>
				← Back to Patient Profile
			</Link>

			{/* Patient Information */}
			{/* Compact Patient Summary Card */}
			<div className="mt-5 rounded-xl border border-border bg-card px-5 py-4 shadow-sm">
				<div className="flex flex-wrap items-center justify-between gap-5">
					{/* Patient Name */}
					<div className="min-w-\[140px]">
						<h1 className="mt-1 text-lg font-bold text-foreground">
							{getPatientFullName(patient)}
						</h1>

						{patient.age !== undefined && (
							<p className="text-xs text-muted-foreground">
								{patient.age} years
							</p>
						)}
					</div>

					{/* Weight */}
					<div>
						<p className="text-sm font-semibold text-muted-foreground">
							Weight
						</p>

						<p className="mt-1 text-sm font-medium text-foreground">
							{patient.weight} kg
						</p>
					</div>

					{/* Medical Conditions */}
					<div className="min-w-0 flex-1">
						<p className="text-sm font-semibold text-muted-foreground">
							Conditions
						</p>

						<p className="mt-1 text-sm text-foreground">
							{patient.conditions.length > 0
								? patient.conditions.join(", ")
								: "None"}
						</p>
					</div>

					{/* Allergies */}
					<div className="min-w-\[100px]">
						<p className="text-sm font-semibold text-muted-foreground">
							Allergies
						</p>

						<div className="mt-1 flex flex-wrap gap-1">
							{patient.allergies.length > 0 ? (
								patient.allergies.map((allergy) => (
									<span
										key={allergy}
										className="rounded-full border border-destructive/30 bg-destructive/10 px-2 py-1 text-xs font-medium text-destructive"
									>
										{allergy}
									</span>
								))
							) : (
								<span className="text-sm text-muted-foreground">None</span>
							)}
						</div>
					</div>

					{/* Day Status and Finish Button */}
					<div className="flex items-center gap-3">
						<span className="whitespace-nowrap rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
							{dayFinished ? "Day finished" : "Draft · day not finished"}
						</span>

						<button
							type="button"
							onClick={() => setDayFinished(patientId, !dayFinished)}
							className="whitespace-nowrap rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							{dayFinished ? "Reopen day" : "Finish day"}
						</button>
					</div>
				</div>
			</div>

			{/* Page Heading */}
			<div className="mt-8">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<h2 className="text-2xl font-bold tracking-tight text-foreground">
						Meal Planner
					</h2>
					<Link
						to="/patients/$patientId/review"
						params={{ patientId }}
						className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						Day Review
					</Link>
				</div>

				<p className="mt-2 text-base text-muted-foreground">
					Search USDA foods, add them to meals, and check nutrient limits.
				</p>
			</div>

			{/* Main Layout */}
			<div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
				{/* LEFT: USDA Food Search */}
				<Card>
					<CardContent className="flex flex-col gap-4">
						{/* Find a Food Heading */}
						<h2 className="text-2xl font-bold text-foreground">Find a food</h2>

						{/* Search Input */}
						<div className="relative">
							<Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

							<Input
								value={searchTerm}
								onChange={(event) => setSearchTerm(event.target.value)}
								placeholder="Search USDA foods, e.g. rice"
								className="pl-8"
								aria-label="Search USDA foods"
							/>
						</div>

						{/* NEW: Add Food To Meal Selection */}
						<div className="space-y-3">
							<p className="text-sm font-semibold text-foreground">
								Add food to
							</p>

							<div className="flex flex-wrap gap-2">
								{MEALS.map((meal) => (
									<Link
										key={meal.id}
										to="/patients/$patientId/meals/$mealId"
										params={{
											patientId,
											mealId: meal.id,
										}}
										className={
											selectedMeal === meal.id
												? "rounded-lg border border-primary bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
												: "rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
										}
									>
										{meal.name}
									</Link>
								))}
							</div>
						</div>

						{/* Search Status */}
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

						{/* Food Search Results */}
						<ul className="flex max-h-96 flex-col gap-2 overflow-y-auto">
							{isSearchable &&
								foods?.map((food) => {
									const allergyFlags = checkFoodAllergies(
										food,
										patient.allergies,
									);
									const noIngredientList =
										patient.allergies.length > 0 && !food.ingredients;

									return (
										<li
											key={food.fdcId}
											className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2 transition-colors hover:bg-muted/40"
										>
											{/* Food Details Link */}
											<Link
												to="/patients/$patientId/meals/$mealId/food/$foodId"
												params={{
													patientId,
													mealId: selectedMeal,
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

											{/* Add Food Button */}
											<Button
												size="sm"
												variant="outline"
												onClick={() => addFood(patientId, selectedMeal, food)}
											>
												Add
											</Button>
										</li>
									);
								})}
						</ul>
					</CardContent>
				</Card>

				{/* MIDDLE: Meal Details */}
				<div className="space-y-4">
					{MEALS.map((meal) => {
						const mealFoods = mealState.getFoods(patientId, meal.id);
						const isSelectedMeal = selectedMeal === meal.id;

						return (
							<Card key={meal.id} size="sm">
								<CardContent
									className={isSelectedMeal ? "space-y-3" : "space-y-0"}
								>
									{/* Meal Header */}
									<Link
										to="/patients/$patientId/meals/$mealId"
										params={{ patientId, mealId: meal.id }}
										aria-current={isSelectedMeal ? "page" : undefined}
										aria-expanded={isSelectedMeal}
										aria-controls={`meal-content-${meal.id}`}
										className="flex w-full items-center justify-between gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
									>
										<span className="flex items-center gap-2">
											{isSelectedMeal ? (
												<ChevronDown
													className="size-4 text-muted-foreground"
													aria-hidden="true"
												/>
											) : (
												<ChevronRight
													className="size-4 text-muted-foreground"
													aria-hidden="true"
												/>
											)}
											<span className="text-lg font-semibold">{meal.name}</span>
										</span>

										<Badge variant="secondary">
											{mealFoods.length}{" "}
											{mealFoods.length === 1 ? "food" : "foods"}
										</Badge>
									</Link>

									{/* Empty Meal */}
									{isSelectedMeal && (
										<div id={`meal-content-${meal.id}`} className="space-y-3">
											{mealFoods.length === 0 ? (
												<div className="rounded-lg border border-dashed border-border bg-background px-3 py-3 text-center">
													<p className="text-sm text-muted-foreground">
														No foods yet — search on the left and add one.
													</p>
												</div>
											) : (
												<>
													<p className="text-xs text-muted-foreground">
														Portions are counted in 100 g units.
													</p>

													{/* Food List */}
													<ul className="divide-y divide-border">
														{mealFoods.map((entry) => (
															<li
																key={entry.id}
																className="flex flex-wrap items-center justify-between gap-2 py-2"
															>
																{/* Food Name */}
																<Link
																	to="/patients/$patientId/meals/$mealId/food/$foodId"
																	params={{
																		patientId,
																		mealId: meal.id,
																		foodId: String(entry.fdcId),
																	}}
																	className="min-w-0 flex-1 text-sm font-medium hover:underline"
																>
																	{entry.description}
																</Link>
																{entry.acceptedWarnings &&
																	entry.acceptedWarnings.length > 0 && (
																		<div>
																			<span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
																				Accepted
																			</span>
																			<ul className="mt-1 list-disc pl-4 text-xs text-muted-foreground">
																				{entry.acceptedWarnings.map(
																					(warning) => (
																						<li key={warning}>{warning}</li>
																					),
																				)}
																			</ul>
																		</div>
																	)}

																{/* Portion Controls */}

																<div className="flex items-center gap-1.5">
																	{/* Decrease */}
																	<Button
																		size="icon-sm"
																		variant="outline"
																		disabled={(entry.portions ?? 1) <= 0.25}
																		aria-label={`Decrease portions of ${entry.description}`}
																		onClick={() =>
																			updatePortions(
																				patientId,
																				meal.id,
																				entry.id,
																				(entry.portions ?? 1) - 0.25,
																			)
																		}
																	>
																		−
																	</Button>

																	{/* Portion Value */}
																	<span className="min-w-10 text-center text-sm">
																		× {entry.portions ?? 1}
																	</span>

																	{/* Increase */}
																	<Button
																		size="icon-sm"
																		variant="outline"
																		aria-label={`Increase portions of ${entry.description}`}
																		onClick={() =>
																			updatePortions(
																				patientId,
																				meal.id,
																				entry.id,
																				(entry.portions ?? 1) + 0.25,
																			)
																		}
																	>
																		+
																	</Button>

																	{/* Remove */}
																	<Button
																		size="sm"
																		variant="outline"
																		onClick={() =>
																			removeFood(patientId, meal.id, entry.id)
																		}
																	>
																		<X className="mr-1 size-4" />
																		Remove
																	</Button>
																</div>
															</li>
														))}
													</ul>
												</>
											)}

											{/* Meal Nutrient Limits */}
											<MealLimitsPanel patientId={patientId} mealId={meal.id} />
										</div>
									)}
								</CardContent>
							</Card>
						);
					})}
				</div>

				{/* RIGHT: Day Limits */}
				<DayLimitsPanel patientId={patientId} />
			</div>
		</div>
	);
}
