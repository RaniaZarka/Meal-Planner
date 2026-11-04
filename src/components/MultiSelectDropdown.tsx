import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type MultiSelectDropdownProps = {
	label: string;
	options: string[];
	selectedValues: string[];
	onChange: (values: string[]) => void;
	placeholder?: string;
	disabled?: boolean;
};

export default function MultiSelectDropdown({
	label,
	options,
	selectedValues,
	onChange,
	placeholder = "Select options",
	disabled = false,
}: MultiSelectDropdownProps) {
	const [isOpen, setIsOpen] = useState(false);
	const [searchTerm, setSearchTerm] = useState("");

	const dropdownRef = useRef<HTMLDivElement>(null);
	const labelId = useId();

	// Close dropdown when clicking outside
	useEffect(() => {
		function handleClickOutside(event: MouseEvent) {
			if (
				dropdownRef.current &&
				!dropdownRef.current.contains(event.target as Node)
			) {
				setIsOpen(false);
				setSearchTerm("");
			}
		}

		document.addEventListener("mousedown", handleClickOutside);

		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, []);

	// Filter options based on search input
	const filteredOptions = options.filter((option) =>
		option.toLowerCase().includes(searchTerm.toLowerCase()),
	);

	// Add or remove selected option
	function handleToggleOption(option: string) {
		if (selectedValues.includes(option)) {
			onChange(selectedValues.filter((value) => value !== option));
		} else {
			onChange([...selectedValues, option]);
		}
	}

	// Toggle dropdown
	function handleToggleDropdown() {
		if (disabled) return;

		setIsOpen((previous) => !previous);
		setSearchTerm("");
	}

	return (
		<div ref={dropdownRef} className="relative w-full">
			{/* Field Label */}
			<span
				id={labelId}
				className="mb-2 block text-sm font-medium text-gray-700"
			>
				{label}
			</span>

			{/* Dropdown Button */}
			<button
				type="button"
				aria-labelledby={labelId}
				aria-expanded={isOpen}
				aria-haspopup="listbox"
				disabled={disabled}
				onClick={handleToggleDropdown}
				className="flex h-12 w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-4 text-left text-sm text-gray-700 shadow-sm hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-100"
			>
				<span className="truncate">
					{selectedValues.length > 0
						? `${selectedValues.length} selected`
						: placeholder}
				</span>

				<ChevronDown
					className={`ml-2 h-4 w-4 shrink-0 transition-transform ${
						isOpen ? "rotate-180" : ""
					}`}
				/>
			</button>

			{/* Dropdown Options */}
			{isOpen && !disabled && (
				<div className="absolute z-50 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg">
					{/* Search Input */}
					<div className="relative border-b border-gray-200 p-2">
						<Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

						<input
							type="text"
							value={searchTerm}
							onChange={(event) => setSearchTerm(event.target.value)}
							placeholder="Search..."
							aria-label={`Search ${label}`}
							className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
						/>
					</div>

					{/* Checkbox List */}
					<fieldset
						aria-labelledby={labelId}
						className="max-h-52 overflow-y-auto p-2"
					>
						{filteredOptions.length === 0 ? (
							<p className="px-3 py-2 text-sm text-gray-500">
								No matching options found.
							</p>
						) : (
							filteredOptions.map((option) => {
								const isSelected = selectedValues.includes(option);

								return (
									<label
										key={option}
										className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
									>
										<input
											type="checkbox"
											checked={isSelected}
											onChange={() => handleToggleOption(option)}
											className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
										/>

										<span className="flex-1">{option}</span>

										{isSelected && (
											<Check
												className="h-4 w-4 text-blue-600"
												aria-hidden="true"
											/>
										)}
									</label>
								);
							})
						)}
					</fieldset>
				</div>
			)}

			{/* Selected Values */}
			{selectedValues.length > 0 && (
				<div className="mt-2">
					<p className="text-sm text-gray-600">{selectedValues.join(", ")}</p>
				</div>
			)}
		</div>
	);
}
