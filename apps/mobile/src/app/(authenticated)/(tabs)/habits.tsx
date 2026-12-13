import AntDesign from "@expo/vector-icons/AntDesign";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AllActiveHabit } from "@/components/all-active-habit";
import { useAppTheme } from "@/components/app-theme-provider";
import { NewHabitDialog } from "@/components/new-habit-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import UserAvatar from "@/components/user-avatar";
import { useListActiveHabit } from "@/hooks/habit/useListActiveHabit";
import { authClient } from "@/lib/auth";
import { useFocusSessionStore } from "@/stores/focus-session-store";

export default function HabitsScreen() {
	const { isDark } = useAppTheme();
	const { isPending: isSessionLoading } = authClient.useSession();
	const { data: habits, isPending: isHabitsLoading } = useListActiveHabit();
	const saveError = useFocusSessionStore((state) => state.saveError);

	function formattedDate() {
		const today = new Date().toDateString();
		const val = today.split(" ");
		const day = val[0].toUpperCase();
		const date = val[2];
		const month = val[1].toUpperCase();

		return `${day} · ${date} ${month}`;
	}

	return (
		<View className="flex-1 bg-background">
			<ScrollView>
				<SafeAreaView className="px-6 pt-6 w-full h-full">
					<View className="flex-row items-center justify-between">
						<Text className="text-xs font-semibold font-inter text-muted-foreground tracking-[1.1px] leading-3">
							{formattedDate()}
						</Text>

						{isSessionLoading ? (
							<Skeleton className="size-10 rounded-full" />
						) : (
							<UserAvatar />
						)}
					</View>

					<View className="flex-row items-center justify-between mt-5">
						<Text className="text-3xl font-[700px] -tracking-[0.6px] leading-[36px]">
							HABITS
						</Text>

						<NewHabitDialog
							trigger={
								<Button size="icon" variant="outline" className="p-0">
									<AntDesign
										name="plus"
										size={18}
										color={isDark ? "#ffffff" : "#000000"}
									/>
								</Button>
							}
						/>
					</View>

					{isHabitsLoading ? (
						<Skeleton className="h-[14px] w-20 rounded-sm mt-0.5" />
					) : (
						<Text className="text-muted-foreground text-xs font-inter font-semibold tracking-widest leading-[14px]">
							{habits?.length ?? 0} {habits?.length === 1 ? "HABIT" : "HABITS"}
						</Text>
					)}

					{saveError ? (
						<Text className="mt-4 font-inter text-xs text-muted-foreground">
							Could not save your last session. {saveError}
						</Text>
					) : null}

					<AllActiveHabit />
				</SafeAreaView>
			</ScrollView>
		</View>
	);
}
