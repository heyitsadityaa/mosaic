import { SafeAreaView } from "react-native-safe-area-context";

import { useAppTheme } from "@/components/app-theme-provider";
import { Text } from "@/components/ui/text";
import { useListActiveHabit } from "@/hooks/habit/useListActiveHabit";
import { getErrorMessage } from "@/services/api/client";
import { ActivityIndicator, ScrollView, View } from "react-native";

export default function AnalyticsScreen() {
	const { isDark } = useAppTheme();
	const { data: habits, isPending, isError, error } = useListActiveHabit();

	if (isPending) return (
		<ActivityIndicator color={isDark ? "#ffffff" : "#000000"} />
	);
	if (isError) return <Text>{getErrorMessage(error)}</Text>;
	if (!habits.length) return <Text>No habits yet.</Text>;
	return (
		<View className="flex-1 bg-background">
			<ScrollView>
				<SafeAreaView className="px-6 pt-6 w-full h-full">
					<View className="flex items-center justify-center">
						<Text className="font-mono font-semibold text-2xl">
							Coming Soon!
						</Text>
					</View>
				</SafeAreaView>
			</ScrollView>
		</View>
	);
}
