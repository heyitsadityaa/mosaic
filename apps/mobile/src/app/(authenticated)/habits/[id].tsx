import { useAppTheme } from "@/components/app-theme-provider";
import { DeleteConfirmationDialog } from "@/components/delete-confirmation-dialog";
import FlipClock from "@/components/flip-clock";
import { HabitHeatmap, HabitHeatmapSkeleton } from "@/components/habit-heatmap";
import { HabitSettingsDialog } from "@/components/habit-settings-dialog";
import { StartStopButton } from "@/components/start-stop-button";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { useFocusElapsed } from "@/hooks/focus/use-focus-elapsed";
import { useDeleteEntry } from "@/hooks/entries/useDeleteEntry";
import { useListEntry } from "@/hooks/entries/useListEntry";
import { useGetHabit } from "@/hooks/habit/useGetHabit";
import { useGetHeatmapHabit } from "@/hooks/habit/useGetHeatmapHabit";
import { formatDuration } from "@/lib/format-duration";
import { getCurrentStreak } from "@/lib/habit-streak";
import { getErrorMessage } from "@/services/api/client";
import { useFocusSessionStore } from "@/stores/focus-session-store";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function formatTime(value: string) {
	const date = new Date(value);
	const hours = String(date.getHours()).padStart(2, "0");
	const minutes = String(date.getMinutes()).padStart(2, "0");

	return `${hours}:${minutes}`;
}

export default function HabitDetailScreen() {
	const { isDark } = useAppTheme();
	const router = useRouter();
	const { id } = useLocalSearchParams<{ id?: string | string[] }>();
	const habitId = Array.isArray(id) ? id[0] : id;
	const { isRunning, elapsedMs } = useFocusElapsed(habitId);
	const saveError = useFocusSessionStore((state) => state.saveError);
	const toggleSession = useFocusSessionStore((state) => state.toggleSession);

	const {
		data: habit,
		isPending: isHabitPending,
		isError: isHabitError,
		error: habitError,
	} = useGetHabit(habitId);

	const {
		data: heatmapData,
		isPending: isHeatmapPending,
		isError: isHeatmapError,
		error: heatmapError,
	} = useGetHeatmapHabit(habitId);

	const {
		data: entries,
		isPending: isEntriesPending,
		isError: isEntriesError,
		error: entriesError,
	} = useListEntry(habitId ?? "");
	const deleteEntry = useDeleteEntry();

	const streak = getCurrentStreak(heatmapData ?? []);
	const todayEntries = entries ?? [];
	const sessionCount = todayEntries.length;
	const todayTotalSecs = todayEntries.reduce(
		(total, entry) => total + (entry.durationSecs ?? 0),
		0,
	);

	const onArchived = () => {
		if (router.canGoBack()) {
			router.back();
		} else {
			router.replace("/habits");
		}
	};

	const handleDelete = (entryId: string) => {
		if (!habitId) return;
		if (!entryId) return;

		return deleteEntry.mutateAsync({ habitId, entryId });
	};

	const handleStartStop = () => {
		if (!habitId) return;

		toggleSession({
			id: habitId,
			name: habit?.name ?? "Focus session",
		});
	};

	if (!habitId) return <Text>Invalid habit ID.</Text>;
	if (isHabitError) return <Text>{getErrorMessage(habitError)}</Text>;
	if (!isHabitPending && !habit) return <Text>Habit not found.</Text>;

	return (
		<View className="flex-1 bg-background">
			<ScrollView>
				<SafeAreaView className="px-6 pt-6 w-full h-full">
					{/* 1. Header: Back button works immediately while habit name & settings load */}
					<View className="flex-row items-center justify-between">
						<View className="flex-row items-center justify-start gap-2">
							<Pressable
								onPress={() => router.back()}
								accessibilityRole="button"
								accessibilityLabel="Go back"
								hitSlop={12}
								className="p-1 active:opacity-60"
							>
								<AntDesign
									name="left"
									size={20}
									color={isDark ? "#ffffff" : "#000000"}
								/>
							</Pressable>

							{isHabitPending ? (
								<Skeleton className="h-7 w-40 rounded-md" />
							) : (
								<Text className="font-inter font-bold text-2xl leading-7 -tracking-[0.48]">
									{habit?.name}
								</Text>
							)}
						</View>

						{isHabitPending || !habit ? (
							<Skeleton className="h-9 w-9 rounded-md" />
						) : (
							<HabitSettingsDialog
								variant="ghost"
								habit={habit}
								onArchived={onArchived}
							/>
						)}
					</View>

					<Separator className="my-3" />

					{/* 2. Stats Row: Streak depends on heatmap; Today total depends on entries */}
					<View className="flex-row items-center gap-32">
						<View className="flex items-start">
							<Text className="font-inter font-semibold text-xs text-muted-foreground uppercase">
								STREAK
							</Text>
							{isHeatmapPending ? (
								<Skeleton className="mt-1 h-5 w-12 rounded-md" />
							) : (
								<Text className="font-inter text-2xl font-bold leading-5">
									{streak}d
								</Text>
							)}
						</View>

						<View className="flex items-start">
							<Text className="font-inter font-semibold text-xs text-muted-foreground uppercase">
								TODAY
							</Text>
							{isEntriesPending ? (
								<Skeleton className="mt-1 h-5 w-20 rounded-md" />
							) : (
								<Text className="font-mono text-xl font-bold leading-5">
									{formatDuration(todayTotalSecs)}
								</Text>
							)}
						</View>
					</View>

					<Separator className="my-3" />

					{/* 3. Focus Session: Interactive immediately; only habit subtitle shows skeleton */}
					<View className="flex">
						<View className="flex-row items-center justify-between">
							<View className="flex gap-2">
								<Text className="font-inter font-semibold text-xs text-muted-foreground uppercase">
									Focus Session
								</Text>
								{isHabitPending ? (
									<Skeleton className="mt-[6px] h-6 w-36 rounded-md" />
								) : (
									<Text className="mt-[6px] font-inter text-lg font-semibold">
										{habit?.name}
									</Text>
								)}
							</View>

							<StartStopButton
								size={14}
								isRunning={isRunning}
								onToggle={handleStartStop}
							/>
						</View>

						<View className="my-8">
							<Pressable
								accessible={isRunning}
								accessibilityHint={
									isRunning ? "Opens the landscape focus timer" : undefined
								}
								accessibilityLabel={
									isRunning ? "Open fullscreen focus timer" : undefined
								}
								accessibilityRole={isRunning ? "button" : undefined}
								disabled={!isRunning}
								onPress={() => router.push("/timer")}
							>
								<FlipClock
									stopwatch
									elapsedMs={elapsedMs}
									isRunning={isRunning}
									shade="primary"
									size="sm"
								/>
							</Pressable>
							{saveError && (
								<Text className="mt-3 text-center font-inter text-xs text-muted-foreground">
									Could not save session. {saveError}
								</Text>
							)}
						</View>
					</View>

					<Separator className="my-3" />

					{/* 4. Heatmap Activity: 7 rows * 18px + 6 gaps * 3px + labels/legend ≈ 180px */}
					<View>
						<View className="flex-row items-center justify-between">
							<Text className="font-inter text-[12px] font-semibold uppercase">
								Activity
							</Text>
							<Text className="text-[11px] text-muted-foreground uppercase">
								Last 3 Months
							</Text>
						</View>

						<View className="my-4 flex items-center justify-center">
							{isHeatmapError ? (
								<Text>{getErrorMessage(heatmapError)}</Text>
							) : isHeatmapPending ? (
								<HabitHeatmapSkeleton />
							) : (
								<HabitHeatmap data={heatmapData} />
							)}
						</View>

						<Separator className="my-3" />

						{/* 5. Today's Sessions List */}
						<View>
							{isEntriesPending ? (
								<Skeleton className="h-4 w-32 rounded-sm" />
							) : (
								<Text className="uppercase font-inter text-xs font-semibold text-muted-foreground">
									Today · {sessionCount}{" "}
									{sessionCount === 1 ? "Session" : "Sessions"}
								</Text>
							)}

							<Separator className="my-2" />

							{isEntriesError ? (
								<Text>{getErrorMessage(entriesError)}</Text>
							) : isEntriesPending ? (
								<View className="gap-3 py-2">
									<Skeleton className="h-11 w-full rounded-md" />
									<Skeleton className="h-11 w-full rounded-md" />
								</View>
							) : sessionCount === 0 ? (
								<View className="py-3">
									<Text className="uppercase font-inter text-xs font-semibold text-muted-foreground">
										No sessions today
									</Text>
									<Text className="mt-1 font-inter text-sm text-muted-foreground">
										Start a focus session
									</Text>
								</View>
							) : (
								todayEntries.map((entry, index) => (
									<View key={entry.id}>
										<View className="flex-row items-center justify-between py-3">
											<Text className="font-inter text-xs font-semibold text-muted-foreground uppercase">
												Ended{" "}
												<Text className="font-inter text-xs font-semibold text-muted-foreground">
													{formatTime(entry.happenedAt)}
												</Text>
											</Text>

											<View className="flex-row gap-3 items-center">
												<Text className="uppercase font-mono text-lg font-bold">
													{formatDuration(entry.durationSecs ?? 0)}
												</Text>
												<DeleteConfirmationDialog
													onConfirm={() => handleDelete(entry.id)}
													trigger={
														<Button
															size="icon"
															variant="ghost"
															className="p-0"
															accessibilityLabel={`Delete session ended at ${formatTime(entry.happenedAt)}`}
														>
															<AntDesign
																name="delete"
																size={18}
																color={isDark ? "#ffffff" : "#000000"}
															/>
														</Button>
													}
												/>
											</View>
										</View>

										{index < todayEntries.length - 1 ? <Separator /> : null}
									</View>
								))
							)}
						</View>
					</View>
				</SafeAreaView>
			</ScrollView>
		</View>
	);
}
