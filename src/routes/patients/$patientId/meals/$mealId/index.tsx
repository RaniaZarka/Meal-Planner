import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
	ChevronDown,
	ChevronRight,
	CircleCheck,
	Clock,
	Search,
	TriangleAlert,
	X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Breadcrumb } from "@/components/Breadcrumb";
import DayLimitsPanel from "@/components/DayLimitsPanel";
import { FoodWarningsBanner, useFoodWarnings } from "@/components/FoodWarnings";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { MealLimitsPanel } from "@/components/MealLimitsPanel";
import { PatientBar } from "@/components/PatientBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { checkFoodAllergies } from "@/lib/allergyCheck";
import { type Food, getFoodDetails, searchFoods } from "@/lib/api";
import { useDayStatusStore } from "@/stores/dayStatusStore";
import {
	isLimitWarningText,
	type MealFoodEntry,
	useMealStore,
} from "@/stores/mealStore";
import { usePatientStore } from "@/stores/patientStore";

export const Route = createFileRoute("/patients/$patientId/meals/$mealId/")({
	component: MealBuilderPage,
});

const MIN_SEARCH_LENGTH = 2;
const DEBOUNCE_MS = 300;

// + and − change the amount by 5 g. Amounts are stored as portions of
// 100 g, so they are worked out in whole grams to avoid 0.30000000004.
const STEP_GRAMS = 5;
const MIN_GRAMS = 5;
const toGrams = (portions: number) => Math.round(portions * 100);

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
	// Under-minimum limits only count as broken once the day is finished
	const dayFinished = useDayStatusStore(
		(state) => state.finishedDays[patientId] ?? false,
	);
	const setDayFinished = useDayStatusStore((state) => state.setDayFinished);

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

	const hasFoods = MEALS.some(
		(meal) => (foodsByMeal[`${patientId}:${meal.id}`] ?? []).length > 0,
	);

	return (
		<div className="w-full">
			<Breadcrumb
				items={[
					{ label: "Home page", link: { to: "/" } },
					{
						label: "Patient Profile",
						link: { to: "/patients/$patientId", params: { patientId } },
					},
					{ label: "Meal Plan" },
				]}
			/>

			<div className="mt-4">
				<PatientBar patient={patient} />
			</div>

			{/* Title, with the Patient Day button at the right end */}
			<div className="mt-4 flex flex-wrap items-end justify-between gap-3">
				<div>
					<h1 className="text-2xl font-bold tracking-tight text-foreground">
						Meal Planner
					</h1>
					{/* Day status pill: amber while planning, green when done.
					    Not red, because red means a broken limit in this app. */}
					<p
						className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${
							dayFinished
								? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200"
								: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
						}`}
					>
						{dayFinished ? (
							<CircleCheck className="size-4" aria-hidden="true" />
						) : (
							<Clock className="size-4" aria-hidden="true" />
						)}
						{dayFinished ? "Day completed" : "Day not finished"}
					</p>
				</div>

				<Link
					to="/patients/$patientId/day"
					params={{ patientId }}
					search={{ fromMeal: selectedMeal }}
					className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					Patient Day
				</Link>
			</div>

			{/* Columns: day limits on the left, meals on the right */}
			<div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
				<div className="space-y-3">
					<h2 className="text-lg font-semibold text-foreground">Day Limits</h2>

					<DayLimitsPanel patientId={patientId} />
				</div>

				<div className="space-y-3 lg:col-span-2">
					<h2 className="text-lg font-semibold text-foreground">Meals</h2>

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
						disabled={!hasFoods && !dayFinished}
						onClick={() => setDayFinished(patientId, !dayFinished)}
					>
						{dayFinished ? "Reopen day" : "Save day"}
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

	// Each meal has its own search box
	const [searchTerm, setSearchTerm] = useState("");
	const [debouncedTerm, setDebouncedTerm] = useState("");
	const [pendingFoodId, setPendingFoodId] = useState<number | null>(null);

	const pendingFoodQuery = useQuery({
		queryKey: ["foodDetails", pendingFoodId],
		queryFn: () =>
			pendingFoodId === null
				? Promise.reject(new Error("No food selected"))
				: getFoodDetails(pendingFoodId),
		enabled: pendingFoodId !== null,
	});

	const pendingWarnings = useFoodWarnings({
		patientId,
		mealId,
		food: pendingFoodQuery.data,
		isInMeal: false,
	});

	const pendingReady =
		pendingFoodId !== null &&
		!pendingFoodQuery.isPending &&
		!pendingFoodQuery.isError &&
		pendingFoodQuery.data !== undefined &&
		!pendingWarnings.isLoading;

	// Nothing wrong with this food: add it right away, no confirmation needed.
	useEffect(() => {
		if (!pendingReady || pendingWarnings.warnings.length > 0) {
			return;
		}

		addFood(patientId, mealId, pendingFoodQuery.data as Food, []);
		setPendingFoodId(null);
		setSearchTerm("");
		navigate({
			to: "/patients/$patientId/meals/$mealId",
			params: { patientId, mealId },
		});
	}, [
		pendingReady,
		pendingWarnings.warnings.length,
		pendingFoodQuery.data,
		patientId,
		mealId,
		addFood,
		navigate,
	]);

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
			{isSearchable && isFetching && <LoadingSpinner label="Searching..." />}
			{isSearchable && isError && (
				<p className="text-sm text-destructive">
					Couldn't search foods. Try again.
				</p>
			)}
			{isSearchable && !isFetching && !isError && foods?.length === 0 && (
				<p className="text-sm text-muted-foreground">No foods found.</p>
			)}
			{pendingFoodId !== null &&
				(pendingFoodQuery.isPending || pendingWarnings.isLoading ? (
					<LoadingSpinner label="Checking food..." />
				) : pendingFoodQuery.isError ? (
					<div className="space-y-2 rounded-lg border border-border p-3">
						<p role="alert">
							Couldn't check this food. Try selecting it again.
						</p>
						<Button variant="outline" onClick={() => setPendingFoodId(null)}>
							Pick another food
						</Button>
					</div>
				) : pendingWarnings.warnings.length > 0 ? (
					<div className="space-y-2 rounded-lg border border-border p-3">
						<FoodWarningsBanner warnings={pendingWarnings.warnings} />

						<div className="flex flex-wrap gap-3">
							<Button
								onClick={() => {
									addFood(
										patientId,
										mealId,
										pendingFoodQuery.data as Food,
										pendingWarnings.warnings.map(
											({ title, detail }) => `${title}: ${detail}`,
										),
									);
									setPendingFoodId(null);
									setSearchTerm("");
									navigate({
										to: "/patients/$patientId/meals/$mealId",
										params: { patientId, mealId },
									});
								}}
							>
								Add anyway
							</Button>

							<Button variant="outline" onClick={() => setPendingFoodId(null)}>
								Pick another food
							</Button>
						</div>
					</div>
				) : null)}
			{/* Search results */}
			{isSearchable && foods && foods.length > 0 && (
				<ul className="flex max-h-72 flex-col gap-1.5 overflow-y-auto">
					{foods.map((food) => {
						const allergyFlags = checkFoodAllergies(food, allergies);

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
									</div>
								</Link>

								<Button
									size="sm"
									className="font-semibold"
									disabled={pendingFoodId === food.fdcId}
									onClick={() => setPendingFoodId(food.fdcId)}
								>
									{pendingFoodId === food.fdcId ? (
										pendingFoodQuery.isPending || pendingWarnings.isLoading ? (
											<LoadingSpinner
												label="Checking..."
												className="text-primary-foreground"
											/>
										) : (
											"Selected"
										)
									) : (
										"Add"
									)}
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
								<MealFoodItem
									key={entry.id}
									patientId={patientId}
									mealId={mealId}
									entry={entry}
								/>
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

function MealFoodItem({
	patientId,
	mealId,
	entry,
}: {
	patientId: string;
	mealId: MealId;
	entry: MealFoodEntry;
}) {
	const updatePortions = useMealStore((state) => state.updatePortions);
	const removeFood = useMealStore((state) => state.removeFood);
	// A bigger amount waiting for "Add anyway". It is not saved (and not
	// counted in the limits) until then.
	const [pendingPortions, setPendingPortions] = useState<number | null>(null);
	const currentPortions = entry.portions ?? 1;
	const currentGrams = toGrams(currentPortions);
	const pendingGrams =
		pendingPortions === null ? null : toGrams(pendingPortions);
	const [quantityDraft, setQuantityDraft] = useState(String(currentGrams));
	// The dietitian is typing a new amount that isn't committed yet
	const isTyping =
		pendingPortions === null && quantityDraft !== String(currentGrams);

	useEffect(() => {
		setQuantityDraft(String(currentGrams));
	}, [currentGrams]);

	// While a warning is open, + adds 5 g to the waiting amount, so the same
	// warning just updates its numbers
	const increase = () => {
		const baseGrams = pendingGrams ?? currentGrams;
		setPendingPortions((baseGrams + STEP_GRAMS) / 100);
	};

	// Less food can't push a limit over, so − saves right away. While a
	// warning is open, it takes 5 g off the waiting amount instead.
	const decrease = () => {
		if (pendingGrams === null) {
			updatePortions(
				patientId,
				mealId,
				entry.id,
				(currentGrams - STEP_GRAMS) / 100,
			);
			return;
		}

		const nextGrams = pendingGrams - STEP_GRAMS;
		if (nextGrams <= currentGrams) {
			setPendingPortions(null);
			setQuantityDraft(String(currentGrams));
		} else {
			setPendingPortions(nextGrams / 100);
		}
	};

	const commitQuantityDraft = () => {
		const grams = Number(quantityDraft);
		if (!Number.isFinite(grams) || grams < MIN_GRAMS) {
			setQuantityDraft(String(currentGrams));
			return;
		}

		const nextPortions = grams / 100;
		if (nextPortions === currentPortions) {
			setQuantityDraft(String(currentGrams));
		} else if (nextPortions > currentPortions) {
			setPendingPortions(nextPortions);
		} else {
			updatePortions(patientId, mealId, entry.id, nextPortions);
		}
	};

	const applyIncrease = useCallback(
		(acceptedWarnings: string[]) => {
			if (pendingPortions === null) return;

			updatePortions(
				patientId,
				mealId,
				entry.id,
				pendingPortions,
				acceptedWarnings,
			);
			setPendingPortions(null);
		},
		[pendingPortions, patientId, mealId, entry.id, updatePortions],
	);

	return (
		<li className="flex flex-wrap items-center justify-between gap-2 py-1.5">
			{/* Drops accepted limit warnings once the limit is no longer over */}
			{pendingPortions === null &&
				(entry.acceptedWarnings ?? []).some(isLimitWarningText) && (
					<AcceptedLimitWarningsSync
						patientId={patientId}
						mealId={mealId}
						entry={entry}
					/>
				)}

			<div className="min-w-0 flex-1">
				<Link
					to="/patients/$patientId/meals/$mealId/food/$foodId"
					params={{
						patientId,
						mealId,
						foodId: String(entry.fdcId),
					}}
					className="inline-flex items-center gap-2 text-sm font-medium hover:underline"
				>
					{entry.description}

					{(entry.acceptedWarnings?.length ?? 0) > 0 && (
						<TriangleAlert
							className="size-4 shrink-0 text-amber-600"
							aria-label="Food added with accepted warnings"
						/>
					)}
				</Link>

				{entry.acceptedWarnings && entry.acceptedWarnings.length > 0 && (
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

			<div className="flex items-center gap-1">
				<Button
					size="icon-xs"
					variant="outline"
					disabled={
						isTyping || (pendingPortions === null && currentGrams <= MIN_GRAMS)
					}
					aria-label={`Decrease ${entry.description} by ${STEP_GRAMS} g`}
					onClick={decrease}
				>
					−
				</Button>

				<Input
					type="number"
					min={MIN_GRAMS}
					step={1}
					value={pendingGrams === null ? quantityDraft : String(pendingGrams)}
					disabled={pendingPortions !== null}
					aria-label={`Quantity in grams of ${entry.description}`}
					className="h-8 w-16 px-1 text-center text-xs font-medium"
					onChange={(event) => setQuantityDraft(event.target.value)}
					onBlur={commitQuantityDraft}
					onKeyDown={(event) => {
						if (event.key === "Enter") {
							event.currentTarget.blur();
						}
					}}
				/>
				<span className="text-xs font-medium">g</span>

				<Button
					size="icon-xs"
					variant="outline"
					disabled={isTyping}
					aria-label={`Increase ${entry.description} by ${STEP_GRAMS} g`}
					onClick={increase}
				>
					+
				</Button>

				<Button
					size="xs"
					variant="outline"
					className="ml-1"
					disabled={
						pendingPortions !== null || quantityDraft !== String(currentGrams)
					}
					onClick={() => removeFood(patientId, mealId, entry.id)}
				>
					<X />
					Remove
				</Button>
			</div>

			{pendingPortions !== null && (
				<QuantityIncreasePrompt
					patientId={patientId}
					mealId={mealId}
					entry={entry}
					currentGrams={currentGrams}
					portions={pendingPortions}
					onCancel={() => {
						setPendingPortions(null);
						setQuantityDraft(String(currentGrams));
					}}
					onConfirm={applyIncrease}
				/>
			)}
		</li>
	);
}

// No UI. Rechecks this food against the limits whenever the meals change
// (a food removed, an amount lowered). An accepted limit warning that is
// no longer over is removed, and one that is still over gets new numbers.
function AcceptedLimitWarningsSync({
	patientId,
	mealId,
	entry,
}: {
	patientId: string;
	mealId: string;
	entry: MealFoodEntry;
}) {
	const syncLimitWarnings = useMealStore((state) => state.syncLimitWarnings);

	const foodQuery = useQuery({
		queryKey: ["foodDetails", entry.fdcId],
		queryFn: () => getFoodDetails(entry.fdcId),
		staleTime: Number.POSITIVE_INFINITY,
	});

	const { warnings, isLoading } = useFoodWarnings({
		patientId,
		mealId,
		food: foodQuery.data,
		isInMeal: true,
	});

	// The limits this food is over right now, as saved text
	const limitWarningsNow = JSON.stringify(
		warnings
			.filter((warning) => warning.id.startsWith("limit-"))
			.map(({ title, detail }) => `${title}: ${detail}`),
	);
	const isReady = foodQuery.data !== undefined && !isLoading;

	useEffect(() => {
		if (isReady) {
			syncLimitWarnings(
				patientId,
				mealId,
				entry.id,
				JSON.parse(limitWarningsNow),
			);
		}
	}, [
		isReady,
		limitWarningsNow,
		patientId,
		mealId,
		entry.id,
		syncLimitWarnings,
	]);

	return null;
}

function QuantityIncreasePrompt({
	patientId,
	mealId,
	entry,
	currentGrams,
	portions,
	onCancel,
	onConfirm,
}: {
	patientId: string;
	mealId: string;
	entry: MealFoodEntry;
	currentGrams: number;
	portions: number;
	onCancel: () => void;
	onConfirm: (acceptedWarnings: string[]) => void;
}) {
	const foodQuery = useQuery({
		queryKey: ["foodDetails", entry.fdcId],
		queryFn: () => getFoodDetails(entry.fdcId),
		staleTime: Number.POSITIVE_INFINITY,
	});

	const pendingWarnings = useFoodWarnings({
		patientId,
		mealId,
		food: foodQuery.data,
		isInMeal: true,
		entryId: entry.id,
		portions,
	});
	const limitWarnings = pendingWarnings.warnings.filter((warning) =>
		warning.id.startsWith("limit-"),
	);
	const isLoading = foodQuery.isPending || pendingWarnings.isLoading;

	useEffect(() => {
		if (isLoading || !foodQuery.data || limitWarnings.length > 0) {
			return;
		}

		onConfirm([]);
	}, [foodQuery.data, isLoading, limitWarnings.length, onConfirm]);

	if (foodQuery.isError) {
		return (
			<div className="w-full space-y-2 rounded-lg border border-border p-3">
				<p role="alert">
					Couldn&apos;t check limits. Quantity wasn&apos;t changed.
				</p>
				<Button size="sm" variant="outline" onClick={onCancel}>
					Cancel
				</Button>
			</div>
		);
	}

	// Only on the first check. After that the warning stays up and just
	// updates its numbers while + is clicked.
	if (isLoading && limitWarnings.length === 0) {
		return (
			<p role="status" className="w-full text-sm text-muted-foreground">
				Checking limits…
			</p>
		);
	}

	if (limitWarnings.length === 0) {
		return null;
	}

	return (
		<div className="w-full space-y-2 rounded-lg border border-border p-3">
			<p className="text-sm font-medium">
				New amount: {toGrams(portions)} g (+{toGrams(portions) - currentGrams}{" "}
				g). Not saved until you click Add anyway.
			</p>
			<FoodWarningsBanner warnings={limitWarnings} action="increase" />
			<div className="flex flex-wrap gap-2">
				<Button
					size="sm"
					disabled={isLoading}
					onClick={() =>
						onConfirm(
							limitWarnings.map(({ title, detail }) => `${title}: ${detail}`),
						)
					}
				>
					Add anyway
				</Button>
				<Button size="sm" variant="outline" onClick={onCancel}>
					Cancel
				</Button>
			</div>
		</div>
	);
}
