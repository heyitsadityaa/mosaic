import { useGetHeatmapHabit } from "@/hooks/habit/useGetHeatmapHabit";
import { useListActiveHabit } from "@/hooks/habit/useListActiveHabit";
import { getErrorMessage } from "@/services/api/client";
import type { Habit } from "@/services/api/habits";
import { useFocusSessionStore } from "@/stores/focus-session-store";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import { HabitHeatmap, HabitHeatmapSkeleton } from "./habit-heatmap";
import { HabitSettingsDialog } from "./habit-settings-dialog";
import { PlayPauseButton } from "./play-pause-button";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Skeleton } from "./ui/skeleton";
import { Text } from "./ui/text";

function HabitCardSkeleton() {
	return (
		<Card className="mt-6">
			<CardHeader className="flex-row items-center justify-between">
				{/* Matches habit.name (leading-[18px]) */}
				<Skeleton className="h-[18px] w-36 rounded-md" />
				{/* Matches HabitSettingsDialog secondary icon button */}
				<Skeleton className="h-8 w-8 rounded-md" />
			</CardHeader>
			<CardContent>
				<View className="flex-row items-end gap-3">
					{/* Matches 7 rows * 10px cellSize + 6 gaps * 2px = 82px */}
					<HabitHeatmapSkeleton variant="compact" className="flex-1" />
					{/* Matches PlayPauseButton */}
					<Skeleton className="h-9 w-9 rounded-full shrink-0" />
				</View>
			</CardContent>
		</Card>
	);
}

function ActiveHabitCard({ habit }: { habit: Habit }) {
	const router = useRouter();
	const session = useFocusSessionStore((state) => state.session);
	const toggleHabit = useFocusSessionStore((state) => state.toggleHabit);
	const isActive = session?.habitId === habit.id;
	const isRunning = isActive && session?.segmentStartedAt != null;
	const {
		data: heatmap,
		isPending,
		isError,
		error,
	} = useGetHeatmapHabit(habit.id);

	if (isError) return <Text>{getErrorMessage(error)}</Text>;

	return (
		<Pressable
			onPress={() =>
				router.push({ pathname: "/habits/[id]", params: { id: habit.id } })
			}
		>
			<Card className="mt-6">
				<CardHeader className="flex-row items-center justify-between">
					<Text className="font-inter font-semibold text-[15px] leading-[18px]">
						{habit.name}
					</Text>

					<HabitSettingsDialog variant="secondary" habit={habit} />
				</CardHeader>
				<CardContent>
					<View className="flex-row items-end gap-3">
						<View className="min-w-0 flex-1">
							{isPending ? (
								<HabitHeatmapSkeleton variant="compact" />
							) : (
								<HabitHeatmap variant="compact" data={heatmap} />
							)}
						</View>
						<View className="shrink-0">
							<PlayPauseButton
								size={10}
								isRunning={isRunning}
								stopPropagation
								onPress={() =>
									toggleHabit({ id: habit.id, name: habit.name })
								}
							/>
						</View>
					</View>
				</CardContent>
			</Card>
		</Pressable>
	);
}

export function AllActiveHabit() {
	const { data: habits, isPending, isError, error } = useListActiveHabit();

	if (isPending) {
		return (
			<>
				<HabitCardSkeleton />
				<HabitCardSkeleton />
				<HabitCardSkeleton />
			</>
		);
	}

	if (isError) return <Text>{getErrorMessage(error)}</Text>;
	if (!habits.length) return <Text>No habits yet.</Text>;

	return (
		<>
			{habits.map((habit) => (
				<ActiveHabitCard key={habit.id} habit={habit} />
			))}
		</>
	);
}
