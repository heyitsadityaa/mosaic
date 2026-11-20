import FlipClock, { type FlipClockHandle } from "@/components/flip-clock";
import { HabitSettingsDialog } from "@/components/habit-settings-dialog";
import { HeatmapCalendar } from "@/components/heatmap-calendar";
import { PlayPauseButton } from "@/components/play-pause-button";
import { ThemedView } from "@/components/themed-view";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { useListEntry } from "@/hooks/entries/useListEntry";
import { useGetHabit } from "@/hooks/habit/useGetHabit";
import { useGetHeatmapHabit } from "@/hooks/habit/useGetHeatmapHabit";
import { getCurrentStreak } from "@/lib/habit-streak";
import { getErrorMessage } from "@/services/api/client";
import Ionicons from "@expo/vector-icons/Ionicons";
import Octicons from "@expo/vector-icons/Octicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, ScrollView, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function formatDuration(totalSeconds: number) {
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = Math.floor(totalSeconds % 60);

	return [hours, minutes, seconds]
		.map((part) => String(part).padStart(2, "0"))
		.join(":");
}

function formatTime(value: string) {
	const date = new Date(value);
	const hours = String(date.getHours()).padStart(2, "0");
	const minutes = String(date.getMinutes()).padStart(2, "0");

	return `${hours}:${minutes}`;
}

export default function HabitDetailScreen() {
	const colorScheme = useColorScheme();
	const router = useRouter();
	const flipClockRef = useRef<FlipClockHandle>(null);
	const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);
	const { id } = useLocalSearchParams<{ id?: string | string[] }>();
	const habitId = Array.isArray(id) ? id[0] : id;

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

	if (!habitId) return <Text>Invalid habit ID.</Text>;
	if (isHabitError) return <Text>{getErrorMessage(habitError)}</Text>;
	if (!isHabitPending && !habit) return <Text>Habit not found.</Text>;

	return (
		<ThemedView className="flex-1">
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
								<Octicons
									name="chevron-left"
									size={30}
									color={colorScheme === "dark" ? "#ffffff" : "#000000"}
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
							<Text className="font-inter font-semibold text-xs text-[#6b6b6b] uppercase">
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
							<Text className="font-inter font-semibold text-xs text-[#6b6b6b] uppercase">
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
								<Text className="font-inter font-semibold text-xs text-[#6b6b6b] uppercase">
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

							<PlayPauseButton
								size={14}
								isRunning={isStopwatchRunning}
								onPress={() => flipClockRef.current?.toggle()}
							/>
						</View>

						<FlipClock
							ref={flipClockRef}
							stopwatch
							size="sm"
							className="my-8"
							onRunningChange={setIsStopwatchRunning}
						/>
					</View>

					<Separator className="my-3" />

					{/* 4. Heatmap Activity: 7 rows * 18px + 6 gaps * 3px + labels/legend ≈ 180px */}
					<View>
						<View className="flex-row items-center justify-between">
							<Text className="text-[12px] font-semibold uppercase">
								Activity
							</Text>
							<Text className="text-[11px] text-[#6b6b6b] uppercase">
								Last 3 Months
							</Text>
						</View>

						<View className="my-4 flex items-center justify-center">
							{isHeatmapError ? (
								<Text>{getErrorMessage(heatmapError)}</Text>
							) : isHeatmapPending ? (
								<Skeleton className="h-[180px] w-full rounded-md" />
							) : (
								<HeatmapCalendar
									title=""
									data={heatmapData ?? []}
									scale="quantile"
									levelClassNames={[
										"bg-heatmap-empty",
										"bg-chart-1",
										"bg-chart-2",
										"bg-chart-3",
										"bg-heatmap-strong",
									]}
									rangeDays={90}
									cellSize={18}
									cellGap={3}
									legend={{
										lessText: "Less",
										moreText: "More",
										placement: "bottom",
									}}
									axisLabels={{
										showMonths: true,
										showWeekdays: true,
										weekdayIndices: [1, 3, 5],
										monthFormat: "short",
										minWeekSpacing: 3,
									}}
									className="w-full bg-transparent p-0 gap-0"
								/>
							)}
						</View>

						<Separator className="my-3" />

						{/* 5. Today's Sessions List */}
						<View>
							{isEntriesPending ? (
								<Skeleton className="h-4 w-32 rounded-sm" />
							) : (
								<Text className="uppercase font-inter text-xs font-semibold text-[#6b6b6b]">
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
									<Text className="uppercase font-inter text-xs font-semibold text-[#6b6b6b]">
										No sessions today
									</Text>
									<Text className="mt-1 font-inter text-sm text-[#6b6b6b]">
										Start a focus session
									</Text>
								</View>
							) : (
								todayEntries.map((entry, index) => (
									<View key={entry.id}>
										<View className="flex-row items-center justify-between py-3">
											<Text className="font-inter text-xs font-semibold text-[#6b6b6b] uppercase">
												Ended{" "}
												<Text className="font-inter text-xs font-semibold text-[#6b6b6b]">
													{formatTime(entry.happenedAt)}
												</Text>
											</Text>

											<View className="flex-row gap-2 items-center">
												<Text className="uppercase font-mono text-lg font-bold">
													{formatDuration(entry.durationSecs ?? 0)}
												</Text>
												<Ionicons
													name="ellipsis-vertical"
													size={18}
													color={colorScheme === "dark" ? "#ffffff" : "#000000"}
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
		</ThemedView>
	);
}
