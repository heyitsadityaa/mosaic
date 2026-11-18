import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedView } from "@/components/themed-view";
import { Text } from "@/components/ui/text";
import { useListActiveHabit } from "@/hooks/habit/useListActiveHabit";
import { getErrorMessage } from "@/services/api/client";
import { ActivityIndicator, ScrollView } from "react-native";

export default function AnalyticsScreen() {
	const { data: habits, isPending, isError, error } = useListActiveHabit();

	if (isPending) return <ActivityIndicator />;
	if (isError) return <Text>{getErrorMessage(error)}</Text>;
	if (!habits.length) return <Text>No habits yet.</Text>;
	return (
		<ThemedView className="flex-1">
			<ScrollView>
				<SafeAreaView className="px-6 pt-6 w-full h-full">
					<ThemedView className="flex items-center justify-center">
						<Text className="font-mono font-semibold text-2xl">
							Coming Soon!
						</Text>
					</ThemedView>
				</SafeAreaView>
			</ScrollView>
		</ThemedView>
	);
}
