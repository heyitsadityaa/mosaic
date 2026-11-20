import { useGetHeatmapHabit } from "@/hooks/habit/useGetHeatmapHabit";
import { useListActiveHabit } from "@/hooks/habit/useListActiveHabit";
import { getErrorMessage } from "@/services/api/client";
import type { Habit } from "@/services/api/habits";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { HabitSettingsDialog } from "./habit-settings-dialog";
import { HeatmapCalendar } from "./heatmap-calendar";
import { PlayPauseButton } from "./play-pause-button";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Skeleton } from "./ui/skeleton";
import { Text } from "./ui/text";

function HabitCardSkeleton() {
	return (
		<Card className="mt-6">
			<CardHeader className="flex-row items-center justify-between">
				{/* Matches habit.name (leading-[18px]) */}
				<Skeleton className="h-[18px] w-36 rounded-md" />
				{/* Matches HabitSettingsDialog secondary icon button */}
				<Skeleton className="h-8 w-8 rounded-md" />
			</CardHeader>
			<CardContent>
				<View className="flex-row items-end gap-3">
					{/* Matches 7 rows * 10px cellSize + 6 gaps * 2px = 82px */}
					<Skeleton className="h-[82px] flex-1 rounded-md" />
					{/* Matches PlayPauseButton */}
					<Skeleton className="h-9 w-9 rounded-full shrink-0" />
				</View>
			</CardContent>
		</Card>
	);
}

function ActiveHabitCard({ habit }: { habit: Habit }) {
	const router = useRouter();
	const [isRunning, setIsRunning] = useState(false);
	const {
		data: heatmap,
		isPending,
		isError,
		error,
	} = useGetHeatmapHabit(habit.id);

	if (isError) return <Text>{getErrorMessage(error)}</Text>;

	return (
		<Pressable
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
							{isPending ? (
								<Skeleton className="h-[82px] w-full rounded-md" />
							) : (
								<HeatmapCalendar
									title=""
									data={heatmap ?? []}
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
							)}
						</View>
						<View className="shrink-0">
							<PlayPauseButton
								size={10}
								isRunning={isRunning}
								onPress={() => setIsRunning((value) => !value)}
							/>
						</View>
					</View>
				</CardContent>
			</Card>
		</Pressable>
	);
}

export function AllActiveHabit() {
	const { data: habits, isPending, isError, error } = useListActiveHabit();

	if (isPending) {
		return (
			<>
				<HabitCardSkeleton />
				<HabitCardSkeleton />
				<HabitCardSkeleton />
			</>
		);
	}

	if (isError) return <Text>{getErrorMessage(error)}</Text>;
	if (!habits.length) return <Text>No habits yet.</Text>;

	return (
		<>
			{habits.map((habit) => (
				<ActiveHabitCard key={habit.id} habit={habit} />
			))}
		</>
	);
}
