import {
	Dialog,
	DialogBody,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { useAppTheme } from "@/components/app-theme-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Text } from "@/components/ui/text";
import UserAvatar from "@/components/user-avatar";
import { useListActiveHabit } from "@/hooks/habit/useListActiveHabit";
import { useGetHeatmapHabit } from "@/hooks/habit/useGetHeatmapHabit";
import { formatDuration } from "@/lib/format-duration";
import { getCurrentStreak } from "@/lib/habit-streak";
import { authClient } from "@/lib/auth";
import { getErrorMessage } from "@/services/api/client";
import { ChevronDown, Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

type AnalyticsPeriod = "year" | "month" | "week";

const periods: { value: AnalyticsPeriod; label: string }[] = [
	{ value: "year", label: "Year" },
	{ value: "month", label: "Month" },
	{ value: "week", label: "Week" },
];

function isAnalyticsPeriod(value: string): value is AnalyticsPeriod {
	return value === "year" || value === "month" || value === "week";
}

function dateKeyInTimeZone(date: Date, timeZone: string) {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).formatToParts(date);
	const year = parts.find((part) => part.type === "year")?.value;
	const month = parts.find((part) => part.type === "month")?.value;
	const day = parts.find((part) => part.type === "day")?.value;

	if (!year || !month || !day) {
		throw new Error("Unable to determine the current date.");
	}

	return `${year}-${month}-${day}`;
}

function dateFromKey(dateKey: string) {
	const [year, month, day] = dateKey.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, day));
}

function dateKeyFromUtcDate(date: Date) {
	const year = date.getUTCFullYear();
	const month = String(date.getUTCMonth() + 1).padStart(2, "0");
	const day = String(date.getUTCDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

function dateFromKeyInLocalTime(dateKey: string) {
	const [year, month, day] = dateKey.split("-").map(Number);
	return new Date(year, month - 1, day);
}

function getPeriodRange(period: AnalyticsPeriod, todayKey: string) {
	const today = dateFromKey(todayKey);
	const year = today.getUTCFullYear();
	const month = today.getUTCMonth();
	let start: Date;
	let days: number;

	if (period === "week") {
		const daysSinceMonday = (today.getUTCDay() + 6) % 7;
		start = new Date(
			Date.UTC(year, month, today.getUTCDate() - daysSinceMonday),
		);
		days = 7;
	} else if (period === "month") {
		start = new Date(Date.UTC(year, month, 1));
		days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
	} else {
		start = new Date(Date.UTC(year, 0, 1));
		const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
		days = isLeapYear ? 366 : 365;
	}

	return { from: dateKeyFromUtcDate(start), days };
}

export default function AnalyticsScreen() {
	const { isDark } = useAppTheme();
	const { data: session, isPending: isSessionPending } =
		authClient.useSession();
	const {
		data: habits = [],
		isPending: isHabitsPending,
		isError: isHabitsError,
		error: habitsError,
	} = useListActiveHabit();
	const [selectedHabitId, setSelectedHabitId] = useState<string>();
	const [period, setPeriod] = useState<AnalyticsPeriod>("month");
	const [isHabitPickerOpen, setIsHabitPickerOpen] = useState(false);

	const timeZone = session?.user.timezone ?? "Asia/Kolkata";
	const timerHabits = habits.filter((habit) => habit.valueType === "timer");
	const selectedHabit =
		timerHabits.find((habit) => habit.id === selectedHabitId) ?? timerHabits[0];
	const todayKey = dateKeyInTimeZone(new Date(), timeZone);
	const periodRange = getPeriodRange(period, todayKey);
	const habitCreatedKey = selectedHabit
		? dateKeyInTimeZone(new Date(selectedHabit.createdAt), timeZone)
		: todayKey;
	const queryFrom =
		habitCreatedKey < periodRange.from ? habitCreatedKey : periodRange.from;

	const {
		data: heatmap = [],
		isPending: isHeatmapPending,
		isError: isHeatmapError,
		error: heatmapError,
	} = useGetHeatmapHabit(selectedHabit?.id, {
		from: queryFrom,
		to: todayKey,
	});

	const totalFocusSeconds = heatmap.reduce(
		(total, cell) =>
			cell.date >= periodRange.from ? total + cell.value : total,
		0,
	);
	const averageFocusSeconds = Math.floor(totalFocusSeconds / periodRange.days);
	const currentStreak = getCurrentStreak(
		heatmap,
		dateFromKeyInLocalTime(todayKey),
	);

	return (
		<View className="flex-1 bg-background">
			<StatusBar style={isDark ? "light" : "dark"} />
			<SafeAreaView className="flex-1 bg-background" edges={["top"]}>
				<ScrollView
					className="flex-1"
					contentContainerClassName="gap-6 px-6 pb-8 pt-6"
					contentInsetAdjustmentBehavior="automatic"
				>
					<View className="flex-row items-center justify-between">
						<Text className="font-inter text-3xl font-bold uppercase leading-[36px] -tracking-[0.6px]">
							Analytics
						</Text>
						{isSessionPending ? (
							<Skeleton className="size-10 rounded-full" />
						) : (
							<UserAvatar />
						)}
					</View>

					{isHabitsPending ? (
						<AnalyticsSkeleton />
					) : isHabitsError ? (
						<Text className="text-sm text-destructive">
							{getErrorMessage(habitsError)}
						</Text>
					) : timerHabits.length === 0 ? (
						<View className="gap-2">
							<Text className="font-inter text-[11px] font-semibold uppercase tracking-[1px]">
								No timer habits
							</Text>
							<Text className="text-xs leading-[18px] text-muted-foreground">
								Create a timer habit to see your focus analytics.
							</Text>
						</View>
					) : selectedHabit ? (
						<>
							<Pressable
								onPress={() => setIsHabitPickerOpen(true)}
								accessibilityRole="button"
								accessibilityLabel={`Selected habit: ${selectedHabit.name}. Choose a different habit.`}
								className="flex-row items-center justify-between border-b border-border pb-3"
							>
								<View className="gap-1">
									<Text className="font-inter text-[8px] uppercase tracking-[1px] text-muted-foreground">
										Habit
									</Text>
									<Text
										numberOfLines={1}
										className="font-inter text-[14px] font-semibold"
									>
										{selectedHabit.name}
									</Text>
								</View>
								<ChevronDown
									size={16}
									color={isDark ? "#a3a3a3" : "#737373"}
									accessible={false}
								/>
							</Pressable>

							<Tabs
								value={period}
								onValueChange={(value) => {
									if (isAnalyticsPeriod(value)) setPeriod(value);
								}}
								className="w-full"
							>
								<TabsList variant="expanded" className="h-[34px]">
									{periods.map((item) => (
										<TabsTrigger
											key={item.value}
											value={item.value}
											variant="expanded"
											className="px-1"
										>
											<Text className="font-inter text-[9px] uppercase tracking-[1px]">
												{item.label}
											</Text>
										</TabsTrigger>
									))}
								</TabsList>
							</Tabs>

							{isHeatmapPending ? (
								<AnalyticsSkeleton />
							) : isHeatmapError ? (
								<Text className="text-sm text-destructive">
									{getErrorMessage(heatmapError)}
								</Text>
							) : (
								<View className="gap-5">
									<View className="gap-2">
										<Text className="font-inter text-[8px] uppercase tracking-[1px] text-muted-foreground">
											Total focus
										</Text>
										<Text className="font-mono text-[30px] font-semibold leading-[36px]">
											{formatDuration(totalFocusSeconds)}
										</Text>
									</View>

									<View className="h-px bg-border" />

									<View className="flex-row gap-8">
										<View className="flex-1 gap-1">
											<Text className="font-inter text-[8px] uppercase tracking-[1px] text-muted-foreground">
												Streak
											</Text>
											<Text className="font-inter text-[15px] font-semibold">
												{currentStreak}d
											</Text>
										</View>
										<View className="flex-1 gap-1">
											<Text className="font-inter text-[8px] uppercase tracking-[1px] text-muted-foreground">
												Avg / day
											</Text>
											<Text className="font-mono text-[12px] font-semibold">
												{formatDuration(averageFocusSeconds)}
											</Text>
										</View>
									</View>

									<View className="h-px bg-border" />

									<Text className="font-inter text-[9px] leading-[13px] text-muted-foreground">
										Stats are per habit. All-time totals and cross-habit rollups
										are not available in Phase 1.
									</Text>
								</View>
							)}
						</>
					) : null}
				</ScrollView>

				{selectedHabit ? (
					<Dialog open={isHabitPickerOpen} onOpenChange={setIsHabitPickerOpen}>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>Select habit</DialogTitle>
							</DialogHeader>
							<DialogBody>
								<View className="gap-1">
									{timerHabits.map((habit) => {
										const isSelected = habit.id === selectedHabit.id;
										return (
											<Pressable
												key={habit.id}
												onPress={() => {
													setSelectedHabitId(habit.id);
													setIsHabitPickerOpen(false);
												}}
												accessibilityRole="button"
												accessibilityState={{ selected: isSelected }}
												className="min-h-12 flex-row items-center justify-between border-b border-border py-3"
											>
												<Text className="font-inter text-sm">{habit.name}</Text>
												{isSelected ? (
													<Check
														size={16}
														color={isDark ? "#ffffff" : "#000000"}
														accessible={false}
													/>
												) : null}
											</Pressable>
										);
									})}
								</View>
							</DialogBody>
						</DialogContent>
					</Dialog>
				) : null}
			</SafeAreaView>
		</View>
	);
}

function AnalyticsSkeleton() {
	return (
		<View className="gap-4">
			<Skeleton className="h-12 w-full" />
			<Skeleton className="h-9 w-full" />
			<Skeleton className="h-10 w-48" />
			<View className="flex-row justify-between">
				<Skeleton className="h-8 w-20" />
				<Skeleton className="h-8 w-28" />
			</View>
		</View>
	);
}
