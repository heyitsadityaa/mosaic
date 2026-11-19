import { useListActiveHabit } from "@/hooks/habit/useListActiveHabit";
import { getErrorMessage } from "@/services/api/client";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { HabitSettingsDialog } from "./habit-settings-dialog";
import { HeatmapCalendar, type HeatmapDatum } from "./heatmap-calendar";
import { PlayPauseButton } from "./play-pause-button";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Text } from "./ui/text";

export function AllActiveHabit() {
	const router = useRouter();
	const activityData = useMemo<HeatmapDatum[]>(() => {
		const today = new Date();
		return Array.from({ length: 180 }, (_, index) => {
			const date = new Date(today);
			date.setDate(today.getDate() - index);
			return {
				date,
				value: (index * 7 + date.getDate()) % 12,
			};
		});
	}, []);
	const { data: habits, isPending, isError, error } = useListActiveHabit();
	if (isPending) return <ActivityIndicator />;
	if (isError) return <Text>{getErrorMessage(error)}</Text>;
	if (!habits.length) return <Text>No habits yet.</Text>;

	return (
		<>
			{habits.map((habit) => (
				<Pressable
					key={habit.id}
					onPress={() =>
						router.push({ pathname: "/habits/[id]", params: { id: habit.id } })
					}
				>
					<Card className="mt-6">
						<CardHeader className="flex-row items-center justify-between">
							<Text className="font-inter font-semibold text-[15px] leading-[18px]">
								{habit.name}
							</Text>

							<HabitSettingsDialog variant="secondary" habit={habit} />
						</CardHeader>
						<CardContent>
							<View className="flex-row items-end gap-3">
								<View className="min-w-0 flex-1">
									<HeatmapCalendar
										title=""
										data={activityData}
										scale="quantile"
										levelClassNames={[
											"bg-heatmap-empty",
											"bg-chart-1",
											"bg-chart-2",
											"bg-chart-3",
											"bg-heatmap-strong",
										]}
										rangeDays={90}
										cellSize={10}
										cellGap={2}
										legend={false}
										axisLabels={false}
										className="w-full bg-transparent p-0 gap-0"
									/>
								</View>
								<View className="shrink-0">
									<PlayPauseButton size={10} />
								</View>
							</View>
						</CardContent>
					</Card>
				</Pressable>
			))}
		</>
	);
}
