import { SafeAreaView } from "react-native-safe-area-context";

import {
	HeatmapCalendar,
	type HeatmapDatum,
} from "@/components/heatmap-calendar";
import { ThemedView } from "@/components/themed-view";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import UserAvatar from "@/components/user-avatar";
import { useColorScheme } from "@/hooks/use-color-scheme.web";
import { useListActiveHabit } from "@/hooks/useListActiveHabit";
import { getErrorMessage } from "@/services/api/client";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useMemo } from "react";
import { ActivityIndicator, FlatList, ScrollView } from "react-native";

export default function HabitsScreen() {
	const colorScheme = useColorScheme();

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

	function formattedDate() {
		const today = new Date().toDateString();
		const val = today.split(" ");
		const day = val[0].toUpperCase();
		const date = val[2];
		const month = val[1].toUpperCase();

		return `${day} · ${date} ${month}`;
	}
	return (
		<ThemedView>
			<ScrollView>
				<SafeAreaView className="px-6 pt-6 w-full h-full">
					<ThemedView className="flex-row items-center justify-between">
						<Text className="text-xs font-semibold font-inter text-[#6b6b6b] tracking-[1.1px] leading-3">
							{formattedDate()}
						</Text>

						<UserAvatar />
					</ThemedView>

					<ThemedView className="flex-row items-center justify-between mt-5">
						<Text className="text-3xl font-[700px] -tracking-[0.6px] leading-[36px]">
							HABITS
						</Text>

						<Button size="icon" variant="outline" className="p-0">
							<AntDesign
								name="plus"
								size={18}
								color={colorScheme === "dark" ? "#ffffff" : "#000000"}
							/>
						</Button>
					</ThemedView>

					<Text className="text-[#6b6b6b] text-xs font-semibold font-inter-semibold tracking-widest leading-[14px]">
						3 HABITS
					</Text>

					<FlatList
						data={habits}
						keyExtractor={(habit) => habit.id}
						renderItem={({ item }) => <Text>{item.name}</Text>}
					/>

					<Card className="mt-6 h-[164px]">
						<CardHeader>
							<Text className="font-inter font-semibold text-[15px] leading-[18px]">
								Deep Work
							</Text>
						</CardHeader>
						<CardContent>
							<HeatmapCalendar
								title=""
								data={activityData}
								levelClassNames={[
									"bg-foreground",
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
					<Card className="mt-6 h-[164px]">
						<Text className="font-inter font-semibold text-[15px] leading-[18px]">
							Deep Work
						</Text>
					</Card>
					<Card className="mt-6 h-[164px]">
						<Text className="font-inter font-semibold text-[15px] leading-[18px]">
							Deep Work
						</Text>
					</Card>
					<Card className="mt-6 h-[164px]">
						<Text className="font-inter font-semibold text-[15px] leading-[18px]">
							Deep Work
						</Text>
					</Card>
					<Card className="mt-6 h-[164px]">
						<Text className="font-inter font-semibold text-[15px] leading-[18px]">
							Deep Work
						</Text>
					</Card>
				</SafeAreaView>
			</ScrollView>
		</ThemedView>
	);
}
