import { HabitSettingsDialog } from "@/components/habit-settings-dialog";
import { ThemedView } from "@/components/themed-view";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";
import { useGetHabit } from "@/hooks/habit/useGetHabit";
import { useGetHeatmapHabit } from "@/hooks/habit/useGetHeatmapHabit";
import { getErrorMessage } from "@/services/api/client";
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
	} = useGetHeatmapHabit(habitId, {
		from: "2026-08-19",
		to: "2026-11-17",
	});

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
				<SafeAreaView className="px-4 pt-4 w-full h-full">
					<View className="flex-row items-center justify-between">
						<View className="flex-row items-center justify-start gap-2">
							<Pressable
								onPress={() => router.back()}
								accessibilityRole="button"
								accessibilityLabel="Go back"
								hitSlop={12}
								className="-ml-1 p-1 active:opacity-60"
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
					<Separator className="my-2" />
				</SafeAreaView>
			</ScrollView>
		</ThemedView>
	);
}
