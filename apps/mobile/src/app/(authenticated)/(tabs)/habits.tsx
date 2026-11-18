import { SafeAreaView } from "react-native-safe-area-context";

import { AllActiveHabit } from "@/components/all-active-habit";
import { NewHabitDialog } from "@/components/new-habit-dialog";
import { ThemedView } from "@/components/themed-view";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import UserAvatar from "@/components/user-avatar";
import { useColorScheme } from "@/hooks/use-color-scheme.web";
import { useListActiveHabit } from "@/hooks/habit/useListActiveHabit";
import { getErrorMessage } from "@/services/api/client";
import AntDesign from "@expo/vector-icons/AntDesign";
import { ActivityIndicator, ScrollView } from "react-native";

export default function HabitsScreen() {
	const colorScheme = useColorScheme();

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

						<NewHabitDialog
							trigger={
								<Button size="icon" variant="outline" className="p-0">
									<AntDesign
										name="plus"
										size={18}
										color={colorScheme === "dark" ? "#ffffff" : "#000000"}
									/>
								</Button>
							}
						/>
					</ThemedView>

					<Text className="text-[#6b6b6b] text-xs font-semibold font-inter-semibold tracking-widest leading-[14px]">
						3 HABITS
					</Text>

					<AllActiveHabit />
				</SafeAreaView>
			</ScrollView>
		</ThemedView>
	);
}
