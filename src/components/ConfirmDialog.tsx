import { TriangleAlert } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
	open: boolean;
	title: string;
	message: string;
	confirmLabel?: string;
	cancelLabel?: string;
	onConfirm: () => void;
	onCancel: () => void;
}

// A styled "Are you sure?" box, used instead of the browser's window.confirm.
// The native <dialog> element handles the Esc key, focus and the dark backdrop.
export function ConfirmDialog({
	open,
	title,
	message,
	confirmLabel = "Delete",
	cancelLabel = "Cancel",
	onConfirm,
	onCancel,
}: ConfirmDialogProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (open && !dialog.open) {
			dialog.showModal();
		} else if (!open && dialog.open) {
			dialog.close();
		}
	}, [open]);

	return (
		// biome-ignore lint/a11y/useKeyWithClickEvents: the click only closes on the backdrop; keyboard users close with Esc (onCancel below)
		<dialog
			ref={dialogRef}
			aria-labelledby="confirm-dialog-title"
			aria-describedby="confirm-dialog-message"
			// Esc key closes the dialog: treat it as Cancel
			onCancel={(event) => {
				event.preventDefault();
				onCancel();
			}}
			// Clicking the dark area outside the box also cancels
			onClick={(event) => {
				if (event.target === event.currentTarget) onCancel();
			}}
			className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-card p-0 text-card-foreground shadow-xl backdrop:bg-black/40"
		>
			<div className="p-6">
				<div className="flex items-start gap-4">
					<span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
						<TriangleAlert className="size-5" aria-hidden="true" />
					</span>

					<div>
						<h2
							id="confirm-dialog-title"
							className="text-lg font-semibold text-foreground"
						>
							{title}
						</h2>
						<p
							id="confirm-dialog-message"
							className="mt-1 text-sm text-muted-foreground"
						>
							{message}
						</p>
					</div>
				</div>

				<div className="mt-6 flex justify-end gap-3">
					{/* Cancel gets focus first, so pressing Enter by mistake is safe */}
					<Button variant="outline" size="lg" autoFocus onClick={onCancel}>
						{cancelLabel}
					</Button>
					<Button
						size="lg"
						onClick={onConfirm}
						className="bg-destructive text-white hover:bg-destructive/90"
					>
						{confirmLabel}
					</Button>
				</div>
			</div>
		</dialog>
	);
}
