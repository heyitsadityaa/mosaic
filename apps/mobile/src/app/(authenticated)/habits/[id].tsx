import FlipClock from "@/components/flip-clock";
import { HabitSettingsDialog } from "@/components/habit-settings-dialog";
import { HeatmapCalendar } from "@/components/heatmap-calendar";
import { PlayPauseButton } from "@/components/play-pause-button";
import { ThemedView } from "@/components/themed-view";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";
import { useGetHabit } from "@/hooks/habit/useGetHabit";
import { useGetHeatmapHabit } from "@/hooks/habit/useGetHeatmapHabit";
import { getErrorMessage } from "@/services/api/client";
import Ionicons from "@expo/vector-icons/Ionicons";
import Octicons from "@expo/vector-icons/Octicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
	ActivityIndicator,
	Pressable,
	ScrollView,
	useColorScheme,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HabitDetailScreen() {
	const colorScheme = useColorScheme();
	const router = useRouter();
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

	const onArchived = () => {
		if (router.canGoBack()) {
			router.back();
		} else {
			router.replace("/habits");
		}
	};

	if (!habitId) return <Text>Invalid habit ID.</Text>;
	if (isHabitPending || isHeatmapPending) return <ActivityIndicator />;
	if (isHabitError) return <Text>{getErrorMessage(habitError)}</Text>;
	if (isHeatmapError) return <Text>{getErrorMessage(heatmapError)}</Text>;
	if (!habit) return <Text>Habit not found.</Text>;

	return (
		<ThemedView className="flex-1">
			<ScrollView>
				<SafeAreaView className="px-6 pt-6 w-full h-full">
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

							<Text className="font-inter font-bold text-2xl leading-7 -tracking-[0.48]">
								{habit.name}
							</Text>
						</View>

						<HabitSettingsDialog
							variant="ghost"
							habit={habit}
							onArchived={onArchived}
						/>
					</View>
					<Separator className="my-3" />

					<View className="flex-row items-center gap-32">
						<View className="flex items-center">
							<Text className="font-inter font-semibold text-xs text-[#6b6b6b] uppercase">
								STREAK
							</Text>
							<Text className="font-inter text-2xl font-bold leading-5">
								12d
							</Text>
						</View>

						<View className="flex items-start">
							<Text className="font-inter font-semibold text-xs text-[#6b6b6b] uppercase">
								TODAY
							</Text>
							<Text className="font-inter text-xl font-bold leading-5">
								02:30:55
							</Text>
						</View>
					</View>
					<Separator className="my-3" />

					<View className="flex ">
						<View className="flex-row items-center justify-between">
							<View className="flex gap-2 ">
								<Text className="font-inter font-semibold text-xs text-[#6b6b6b] uppercase">
									Focus Session
								</Text>
								<Text className="mt-[6px] font-inter text-lg font-semibold">
									{habit.name}
								</Text>
							</View>

							<PlayPauseButton size={14} />
						</View>

						<FlipClock size="sm" className="my-8" />
					</View>
					<Separator className="my-3" />

					<View className="">
						<View className="flex-row items-center justify-between">
							<Text className="text-[12px] font-semibold uppercase">
								Activity
							</Text>
							<Text className="text-[11px] text-[#6b6b6b] uppercase">
								Last 3 Months
							</Text>
						</View>

						<View className="my-4 flex items-center justify-center">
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
						</View>
						<Separator className="my-3" />

						<View>
							<View>
								<Text className="uppercase font-inter text-xs font-semibold text-[#6b6b6b]">
									Today · 1 Session
								</Text>

								{/* <Text className="uppercase">
								Edit
								</Text> */}
							</View>

							<Separator className="my-2" />
							<View className="flex-row items-center justify-between">
								<Text className="font-inter text-xs font-semibold text-[#6b6b6b] uppercase">
									Ended{" "}
									<Text className="font-inter text-xs font-semibold text-[#6b6b6b]">
										11:31
									</Text>
								</Text>

								<View className="flex-row gap-2 items-center">
									<Text className="uppercase font-mono text-lg font-bold">
										02:30:57
									</Text>
									<Ionicons
										name="ellipsis-vertical"
										size={18}
										color={colorScheme === "dark" ? "#ffffff" : "#000000"}
									/>
								</View>
							</View>
						</View>
					</View>
				</SafeAreaView>
			</ScrollView>
		</ThemedView>
	);
}
