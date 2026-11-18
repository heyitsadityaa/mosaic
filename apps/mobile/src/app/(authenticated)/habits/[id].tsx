import { Text } from "@/components/ui/text";
import { useGetHabit } from "@/hooks/habit/useGetHabit";
import { useGetHeatmapHabit } from "@/hooks/habit/useGetHeatmapHabit";
import { getErrorMessage } from "@/services/api/client";
import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator, View } from "react-native";

export default function HabitDetailScreen() {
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
	} = useGetHeatmapHabit(habitId, {
		from: "2026-08-19",
		to: "2026-11-17",
	});

	if (!habitId) return <Text>Invalid habit ID.</Text>;
	if (isHabitPending || isHeatmapPending) return <ActivityIndicator />;
	if (isHabitError) return <Text>{getErrorMessage(habitError)}</Text>;
	if (isHeatmapError) return <Text>{getErrorMessage(heatmapError)}</Text>;
	if (!habit) return <Text>Habit not found.</Text>;

	return (
		<View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
			<Text>{habit.name}</Text>
			<Text>{habit.valueType}</Text>
			<Text>{habit.color}</Text>

			{heatmapData?.map((cell) => (
				<View key={cell.date}>
					<Text>{cell.date}</Text>
					<Text>{cell.value}</Text>
				</View>
			))}
		</View>
	);
}
