import { useArchiveHabit } from "@/hooks/habit/useArchiveHabit";
import { useUpdateHabit } from "@/hooks/habit/useUpdateHabit";
import { cn } from "@/lib/utils";
import type { ApiError } from "@/services/api/client";
import type { Habit } from "@/services/api/habits";
import { useAppTheme } from "@/components/app-theme-provider";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef, useState } from "react";
import {
	ActivityIndicator,
	Platform,
	TextInput,
	View,
} from "react-native";
import { Button } from "./ui/button";
import {
	Dialog,
	DialogBody,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "./ui/dialog";
import { Separator } from "./ui/separator";
import { Text } from "./ui/text";

const EMPTY_NAME_ERROR = "ENTER A NAME";
const DUPLICATE_NAME_ERROR = "A HABIT WITH THIS NAME ALREADY EXISTS";

function isDuplicateHabitError(error: ApiError) {
	const message = error.message.toLowerCase();

	return (
		error.statusCode === 409 ||
		message.includes("already exists") ||
		message.includes("duplicate")
	);
}

export function HabitSettingsDialog({
	habit,
	variant,
	onArchived,
}: {
	habit: Habit;
	variant:
		| "secondary"
		| "link"
		| "default"
		| "destructive"
		| "outline"
		| "ghost"
		| null
		| undefined;
	onArchived?: () => void;
}) {
	const { isDark } = useAppTheme();
	const [open, setOpen] = useState(false);
	const [touched, setTouched] = useState(false);
	const [focused, setFocused] = useState(false);
	const [name, setName] = useState(habit.name);
	const updateHabit = useUpdateHabit();
	const archiveHabit = useArchiveHabit();

	const trimmedName = name.trim();
	const isSaving = updateHabit.isPending;
	const isArchiving = archiveHabit.isPending;
	const isBusy = isSaving || isArchiving;
	// The dialog primitive's Android back handler keeps the first callback it
	// receives, so read the live value from a ref instead of the closure.
	const isBusyRef = useRef(isBusy);
	useEffect(() => {
		isBusyRef.current = isBusy;
	}, [isBusy]);
	const isChanged = trimmedName !== habit.name;
	const canSubmit = trimmedName.length > 0 && isChanged;
	const showEmptyError = touched && trimmedName.length === 0;
	const duplicateError =
		updateHabit.error && isDuplicateHabitError(updateHabit.error)
			? DUPLICATE_NAME_ERROR
			: null;
	const requestError =
		updateHabit.error && !duplicateError ? updateHabit.error.message : null;
	const helper = showEmptyError
		? EMPTY_NAME_ERROR
		: (duplicateError ?? requestError);
	// §2.14: any visible error uses the same 2px border + helper treatment.
	const invalid = Boolean(helper);
	const archiveError = archiveHabit.error?.message ?? null;
	const saveDisabled = !canSubmit || isBusy;

	function reset() {
		setName(habit.name);
		setTouched(false);
		setFocused(false);
		updateHabit.reset();
		archiveHabit.reset();
	}

	function handleOpenChange(nextOpen: boolean) {
		// DESIGN.md §3.4: close/scrim dismissal waits for the request to settle.
		if (!nextOpen && isBusyRef.current) return;

		setOpen(nextOpen);

		if (nextOpen) reset();
	}

	function submit() {
		if (isBusy) return;

		if (!canSubmit) {
			setTouched(true);
			return;
		}

		updateHabit.mutate(
			{ habitId: habit.id, input: { name: trimmedName } },
			{
				onSuccess: () => {
					setOpen(false);
				},
			},
		);
	}

	function archive() {
		if (isBusy) return;

		archiveHabit.mutate(habit.id, {
			onSuccess: () => {
				setOpen(false);
				onArchived?.();
			},
		});
	}

	function handleNameChange(value: string) {
		setName(value);

		if (updateHabit.isError) updateHabit.reset();
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<Button variant={variant} size="icon" className="p-0 rounded-full">
					<Ionicons
						name="ellipsis-vertical"
						size={22}
						color={isDark ? "#ffffff" : "#000000"}
					/>
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Habit Settings</DialogTitle>
				</DialogHeader>
				<DialogBody>
					<View className="mt-1.5">
						<Text className="font-inter font-bold text-[10px] uppercase leading-[12px] tracking-[1px] text-muted-foreground">
							Habit name
						</Text>
						<TextInput
							value={name}
							onChangeText={handleNameChange}
							onFocus={() => setFocused(true)}
							onBlur={() => {
								setFocused(false);
								setTouched(true);
							}}
							onSubmitEditing={submit}
							editable={!isBusy}
							placeholder="Deep Work"
							placeholderTextColor={isDark ? "#9b9b9b" : "#6b6b6b"}
							selectionColor={isDark ? "#ffffff" : "#000000"}
							keyboardAppearance={isDark ? "dark" : "light"}
							autoCapitalize="words"
							autoCorrect={false}
							returnKeyType="done"
							textAlignVertical="center"
							underlineColorAndroid="transparent"
							accessibilityLabel="Habit name"
							className={cn(
								"mt-2 h-[52px] w-full rounded-none border bg-transparent px-3.5 py-0 font-inter font-medium text-[15px] leading-[18px] text-foreground outline-none",
								invalid || focused ? "border-2" : "border",
								"border-input",
							)}
						/>
						{helper ? (
							<Text
								accessibilityLiveRegion="polite"
								className="mt-2 font-inter font-semibold text-[12px] uppercase leading-[18px] text-foreground"
							>
								{helper}
							</Text>
						) : null}
					</View>

					<Button
						onPress={submit}
						disabled={saveDisabled}
						accessibilityLabel="Save habit"
						className={cn(
							"mt-[14px] h-[52px]",
							saveDisabled && !isSaving && "opacity-40",
							isSaving && "opacity-100",
						)}
					>
						{isSaving ? (
							<ActivityIndicator
								size={Platform.OS === "ios" ? "small" : 16}
								color={isDark ? "#000000" : "#ffffff"}
								style={
									Platform.OS === "ios"
										? { transform: [{ scale: 0.8 }] }
										: undefined
								}
							/>
						) : (
							<Text className="font-inter font-semibold text-[16px] leading-[19px]">
								SAVE
							</Text>
						)}
					</Button>

					<Separator className="my-4" />

					<Button
						variant="outline"
						onPress={archive}
						disabled={isBusy}
						accessibilityLabel="Archive habit"
					>
						{isArchiving ? (
							<ActivityIndicator
								size={Platform.OS === "ios" ? "small" : 16}
								color={isDark ? "#ffffff" : "#000000"}
								style={
									Platform.OS === "ios"
										? { transform: [{ scale: 0.8 }] }
										: undefined
								}
							/>
						) : (
							<Text className="font-inter text-sm">ARCHIVE HABIT</Text>
						)}
					</Button>

					{archiveError ? (
						<Text
							accessibilityLiveRegion="polite"
							className="mt-2 font-inter font-semibold text-[12px] uppercase leading-[18px] text-foreground"
						>
							{archiveError}
						</Text>
					) : null}

					<Text className="text-muted-foreground font-inter text-xs mt-2">
						History is kept, but the habit disappears from your dashboard.
						Restore is not available in Phase 1.
					</Text>
				</DialogBody>
			</DialogContent>
		</Dialog>
	);
}
