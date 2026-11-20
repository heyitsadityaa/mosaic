import AntDesign from "@expo/vector-icons/AntDesign";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AllActiveHabit } from "@/components/all-active-habit";
import { NewHabitDialog } from "@/components/new-habit-dialog";
import { ThemedView } from "@/components/themed-view";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import UserAvatar from "@/components/user-avatar";
import { useListActiveHabit } from "@/hooks/habit/useListActiveHabit";
import { useColorScheme } from "@/hooks/use-color-scheme.web";
import { authClient } from "@/lib/auth";

export default function HabitsScreen() {
	const colorScheme = useColorScheme();
	const { isPending: isSessionLoading } = authClient.useSession();
	const { data: habits, isPending: isHabitsLoading } = useListActiveHabit();

	function formattedDate() {
		const today = new Date().toDateString();
		const val = today.split(" ");
		const day = val[0].toUpperCase();
		const date = val[2];
		const month = val[1].toUpperCase();

		return `${day} · ${date} ${month}`;
	}

	return (
		<ThemedView className="flex-1">
			<ScrollView>
				<SafeAreaView className="px-6 pt-6 w-full h-full">
					<ThemedView className="flex-row items-center justify-between">
						<Text className="text-xs font-semibold font-inter text-[#6b6b6b] tracking-[1.1px] leading-3">
							{formattedDate()}
						</Text>

						{isSessionLoading ? (
							<Skeleton className="size-10 rounded-full" />
						) : (
							<UserAvatar />
						)}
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

					{isHabitsLoading ? (
						<Skeleton className="h-[14px] w-20 rounded-sm mt-0.5" />
					) : (
						<Text className="text-[#6b6b6b] text-xs font-semibold font-inter-semibold tracking-widest leading-[14px]">
							{habits?.length ?? 0} {habits?.length === 1 ? "HABIT" : "HABITS"}
						</Text>
					)}

					<AllActiveHabit />
				</SafeAreaView>
			</ScrollView>
		</ThemedView>
	);
}
