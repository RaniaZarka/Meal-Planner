interface FieldErrorProps {
	// Used by the input's aria-describedby, so screen readers read the error
	id: string;
	message?: string;
}

// Red error text shown under a form field. Renders nothing when valid.
export function FieldError({ id, message }: FieldErrorProps) {
	if (!message) return null;

	return (
		<p id={id} className="mt-1 text-xs font-medium text-destructive">
			{message}
		</p>
	);
}
