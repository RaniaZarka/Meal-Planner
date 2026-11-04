import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import DayLimitsPanel from "@/components/DayLimitsPanel";
import { MealLimitsPanel } from "@/components/MealLimitsPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { searchFoods } from "@/lib/api";
import { useMealStore } from "@/stores/mealStore";

export const Route = createFileRoute("/patients/$patientId/meals/$mealId/")({
	component: MealBuilderPage,
});

const MIN_SEARCH_LENGTH = 2;
const DEBOUNCE_MS = 300;

function MealBuilderPage() {
	const { patientId, mealId } = Route.useParams();

	const [searchTerm, setSearchTerm] = useState("");
	const [debouncedTerm, setDebouncedTerm] = useState("");

	// Debounce the search box so we don't hit the USDA API on every keystroke.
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

	//const { addFood, removeFood, getFoods } = useMealStore();
	const { addFood, removeFood, updatePortions, getFoods } = useMealStore();
	const mealFoods = getFoods(patientId, mealId);

	return (
		<div>
			<h1 className="text-3xl font-bold capitalize">{mealId} Meal Builder</h1>

			<p className="mt-2 text-muted-foreground">
				Search USDA foods, add them to this meal, and check daily limits.
			</p>

			<div className="mt-6 grid gap-6 md:grid-cols-3">
				{/* Food list with search box (task 2) */}
				<Card>
					<CardContent className="flex flex-col gap-4">
						<h2 className="font-semibold">Find a food</h2>

						<div className="relative">
							<Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
							<Input
								value={searchTerm}
								onChange={(event) => setSearchTerm(event.target.value)}
								placeholder="Search USDA foods, e.g. rice"
								className="pl-8"
								aria-label="Search USDA foods"
							/>
						</div>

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

						<ul className="flex max-h-96 flex-col gap-2 overflow-y-auto">
							{foods?.map((food) => (
								<li
									key={food.fdcId}
									className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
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
										{food.dataType && (
											<Badge variant="outline" className="mt-1">
												{food.dataType}
											</Badge>
										)}
									</Link>

									<Button
										size="sm"
										variant="outline"
										onClick={() => addFood(patientId, mealId, food)}
									>
										Add
									</Button>
								</li>
							))}
						</ul>
					</CardContent>
				</Card>

				{/* The meal so far */}
				<Card>
					<CardContent className="flex flex-col gap-4">
						<div className="flex items-center gap-2">
							<h2 className="font-semibold">Meal so far</h2>
							{mealFoods.length > 0 && (
								<Badge variant="secondary">{mealFoods.length}</Badge>
							)}
						</div>

						{mealFoods.length > 0 && (
							<p className="text-xs text-muted-foreground">
								Portions are counted in 100 g units.
							</p>
						)}

						{mealFoods.length === 0 ? (
							<p className="text-sm text-muted-foreground">
								No foods added yet. Search and add foods from the list.
							</p>
						) : (
							<ul className="flex flex-col gap-2">
								{mealFoods.map((entry) => (
									<li
										key={entry.id}
										className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
									>
										<Link
											to="/patients/$patientId/meals/$mealId/food/$foodId"
											params={{
												patientId,
												mealId,
												foodId: String(entry.fdcId),
											}}
											className="min-w-0 truncate text-sm font-medium hover:underline"
										>
											{entry.description}
										</Link>

										<div className="flex items-center gap-2">
											<Button
												size="icon-sm"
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

											<span className="min-w-8 text-center text-sm">
												{entry.portions ?? 1}
											</span>

											<Button
												size="icon-sm"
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
												size="icon-sm"
												variant="ghost"
												aria-label={`Remove ${entry.description}`}
												onClick={() => removeFood(patientId, mealId, entry.id)}
											>
												<X className="size-4" />
											</Button>
										</div>
									</li>
								))}
							</ul>
						)}

						<MealLimitsPanel patientId={patientId} mealId={mealId} />
					</CardContent>
				</Card>

				<DayLimitsPanel patientId={patientId} />
			</div>
		</div>
	);
}
