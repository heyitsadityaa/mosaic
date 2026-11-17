import { useListActiveHabit } from "@/hooks/useListActiveHabit";
import { getErrorMessage } from "@/services/api/client";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { ActivityIndicator, Pressable, useColorScheme } from "react-native";
import { HeatmapCalendar, type HeatmapDatum } from "./heatmap-calendar";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Text } from "./ui/text";

export function AllActiveHabit() {
	const colorScheme = useColorScheme();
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
	const isDark = colorScheme === "dark";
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
					<Card className="mt-6 h-[164px]">
						<CardHeader>
							<Text className="font-inter font-semibold text-[15px] leading-[18px]">
								{habit.name}
							</Text>
						</CardHeader>
						<CardContent>
							<HeatmapCalendar
								title=""
								data={activityData}
								levelClassNames={[
									"bg-secondary",
									"bg-chart-1",
									"bg-chart-2",
									"bg-chart-3",
									"bg-primary",
								]}
								rangeDays={110}
								cellSize={10}
								cellGap={2}
								legend={false}
								axisLabels={false}
								className="w-full bg-transparent p-0 gap-0"
							/>
						</CardContent>
					</Card>
				</Pressable>
			))}
		</>
	);
}
