import type { ReactElement } from "react";
import { useState } from "react";
import { ActivityIndicator, Platform } from "react-native";
import { useAppTheme } from "@/components/app-theme-provider";
import { Button } from "./ui/button";
import {
	Dialog,
	DialogBody,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "./ui/dialog";
import { Text } from "./ui/text";

export function DeleteConfirmationDialog({
	trigger,
	onConfirm,
	title = "Delete this session?",
	description = "This session will be permanently removed. This can't be undone.",
	confirmLabel = "DELETE SESSION",
	cancelLabel = "CANCEL",
}: {
	trigger: ReactElement;
	onConfirm: () => Promise<unknown> | undefined;
	title?: string;
	description?: string;
	confirmLabel?: string;
	cancelLabel?: string;
}) {
	const { isDark } = useAppTheme();
	const [open, setOpen] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	function handleOpenChange(nextOpen: boolean) {
		// Keep the dialog open while the delete request is in flight.
		if (!nextOpen && isDeleting) return;

		setOpen(nextOpen);

		if (nextOpen) setError(null);
	}

	async function confirm() {
		if (isDeleting) return;

		setIsDeleting(true);
		setError(null);

		try {
			await onConfirm();
			setOpen(false);
		} catch (e) {
			setError(
				e instanceof Error ? e.message : "Could not delete. Please try again.",
			);
		} finally {
			setIsDeleting(false);
		}
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>{trigger}</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
				</DialogHeader>
				<DialogBody contentContainerClassName="pb-0">
					<DialogDescription>{description}</DialogDescription>
					{error ? (
						<Text
							accessibilityLiveRegion="polite"
							className="mt-3 font-inter font-semibold text-[12px] uppercase leading-[18px] text-foreground"
						>
							{error}
						</Text>
					) : null}
				</DialogBody>
				<DialogFooter className="pt-4">
					<Button
						variant="outline"
						onPress={() => setOpen(false)}
						disabled={isDeleting}
						className="h-[52px]"
					>
						<Text className="font-inter text-sm">{cancelLabel}</Text>
					</Button>
					<Button
						variant="destructive"
						onPress={confirm}
						disabled={isDeleting}
						accessibilityLabel={confirmLabel}
						className="h-[52px]"
					>
						{isDeleting ? (
							<ActivityIndicator
								size={Platform.OS === "ios" ? "small" : 16}
								color={isDark ? "#000000" : "#ffffff"}
							/>
						) : (
							<Text className="font-inter font-semibold text-[16px] leading-[19px]">
								{confirmLabel}
							</Text>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
