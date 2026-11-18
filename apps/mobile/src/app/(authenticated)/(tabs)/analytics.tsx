import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedView } from "@/components/themed-view";
import { Text } from "@/components/ui/text";
import { useListActiveHabit } from "@/hooks/habit/useListActiveHabit";
import { getErrorMessage } from "@/services/api/client";
import { ActivityIndicator, FlatList } from "react-native";

export default function AnalyticsScreen() {
	const { data: habits, isPending, isError, error } = useListActiveHabit();

	if (isPending) return <ActivityIndicator />;
	if (isError) return <Text>{getErrorMessage(error)}</Text>;
	if (!habits.length) return <Text>No habits yet.</Text>;
	return (
		<ThemedView>
			<SafeAreaView className="flex items-center justify-center h-full w-full">
				<Text className="font-mono-semibold text-2xl">Coming Soon!</Text>
				<FlatList
					data={habits}
					keyExtractor={(habit) => habit.id}
					renderItem={({ item }) => <Text>{item.name}</Text>}
				/>
			</SafeAreaView>
		</ThemedView>
	);
}
