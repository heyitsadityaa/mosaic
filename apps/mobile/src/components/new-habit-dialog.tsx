import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogBody,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Text } from "@/components/ui/text";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useCreateHabit } from "@/hooks/habit/useCreateHabit";
import { cn } from "@/lib/utils";
import type { ApiError } from "@/services/api/client";
import { useEffect, useRef, useState, type ReactElement } from "react";
import { ActivityIndicator, Platform, TextInput, View } from "react-native";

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

type NewHabitDialogProps = {
	trigger: ReactElement;
};

export function NewHabitDialog({ trigger }: NewHabitDialogProps) {
	const colorScheme = useColorScheme();
	const isDark = colorScheme === "dark";
	const [open, setOpen] = useState(false);
	const [name, setName] = useState("");
	const [touched, setTouched] = useState(false);
	const [focused, setFocused] = useState(false);
	const createHabit = useCreateHabit();

	const trimmedName = name.trim();
	const isSaving = createHabit.isPending;
	// The dialog primitive's Android back handler keeps the first callback it
	// receives, so read the live value from a ref instead of the closure.
	const isSavingRef = useRef(isSaving);
	useEffect(() => {
		isSavingRef.current = isSaving;
	}, [isSaving]);
	const canSubmit = trimmedName.length > 0;
	const showEmptyError = touched && !canSubmit;
	const duplicateError =
		createHabit.error && isDuplicateHabitError(createHabit.error)
			? DUPLICATE_NAME_ERROR
			: null;
	const requestError =
		createHabit.error && !duplicateError ? createHabit.error.message : null;
	const helper = showEmptyError
		? EMPTY_NAME_ERROR
		: (duplicateError ?? requestError);
	// §2.14: any visible error uses the same 2px border + helper treatment.
	const invalid = Boolean(helper);

	function reset() {
		setName("");
		setTouched(false);
		setFocused(false);
		createHabit.reset();
	}

	function handleOpenChange(nextOpen: boolean) {
		// DESIGN.md §3.4: close/scrim dismissal waits for the request to settle.
		if (isSavingRef.current) return;

		setOpen(nextOpen);

		if (!nextOpen) reset();
	}

	function submit() {
		if (isSaving) return;

		if (!canSubmit) {
			setTouched(true);
			return;
		}

		createHabit.mutate(
			{ name: trimmedName, valueType: "timer" },
			{
				onSuccess: () => {
					setOpen(false);
					reset();
				},
			},
		);
	}

	function handleNameChange(value: string) {
		setName(value);

		if (createHabit.isError) createHabit.reset();
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>{trigger}</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>New habit</DialogTitle>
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
							editable={!isSaving}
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
								"mt-2 h-[52px] w-full rounded-none border bg-transparent px-3.5 py-0 font-inter-medium text-[15px] leading-[18px] text-foreground outline-none",
								invalid || focused ? "border-2" : "border",
								"border-input",
							)}
						/>
						{helper ? (
							<Text
								accessibilityLiveRegion="polite"
								className="mt-2 font-inter-semibold text-[12px] uppercase leading-[18px] text-foreground"
							>
								{helper}
							</Text>
						) : null}
					</View>

					<View className="mt-[11px] flex-row items-center justify-between">
						<View className="flex-row items-baseline gap-2">
							<Text className="font-inter-bold text-[10px] uppercase leading-[12px] tracking-[1px] text-muted-foreground">
								Type
							</Text>
							<Text className="font-inter-semibold text-[15px] leading-[18px] text-foreground">
								TIMER
							</Text>
						</View>
						<Text className="font-inter-semibold text-[10px] uppercase leading-[12px] tracking-[1px] text-muted-foreground">
							Phase 1
						</Text>
					</View>

					<Text className="mt-[7px] font-inter text-[12px] leading-[18px] text-muted-foreground">
						Tracking type can&apos;t be changed after creation.
					</Text>

					<Button
						onPress={submit}
						disabled={!canSubmit || isSaving}
						accessibilityLabel="Create habit"
						className={cn(
							"mt-[14px] h-[52px]",
							!canSubmit && !isSaving && "opacity-40",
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
							<Text className="font-inter-semibold text-[16px] leading-[19px]">
								CREATE HABIT
							</Text>
						)}
					</Button>
				</DialogBody>
			</DialogContent>
		</Dialog>
	);
}
