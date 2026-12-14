import { useAppTheme } from "@/components/app-theme-provider";
import FlipClock from "@/components/flip-clock";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useFocusElapsed } from "@/hooks/focus/use-focus-elapsed";
import { cn } from "@/lib/utils";
import { useFocusSessionStore } from "@/stores/focus-session-store";
import Fontisto from "@expo/vector-icons/Fontisto";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	BackHandler,
	Platform,
	Pressable,
	useWindowDimensions,
	View,
} from "react-native";
import Animated, {
	Easing,
	useAnimatedStyle,
	useReducedMotion,
	useSharedValue,
	withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

type EndingSession = {
	habitId: string;
	habitName: string;
	startedAt: number;
	elapsedMs: number;
	segmentId: string | null;
};

function formatStartedAt(startedAt: number) {
	const date = new Date(startedAt);
	const minutes = String(date.getMinutes()).padStart(2, "0");

	return `${date.getHours()}:${minutes}`;
}

function MinimizeGlyph({ color }: { color: string }) {
	return (
		<Svg width={18} height={18} viewBox="0 0 18 18" fill="none">
			<Path
				d="M1 1L7 7M7 2V7H2M17 17L11 11M11 16V11H16"
				stroke={color}
				strokeWidth={2}
				strokeLinecap="square"
			/>
		</Svg>
	);
}

export default function TimerScreen() {
	const { isDark } = useAppTheme();
	const router = useRouter();
	const insets = useSafeAreaInsets();
	const { height: windowHeight } = useWindowDimensions();
	const reduceMotion = useReducedMotion();

	const session = useFocusSessionStore((state) => state.session);
	const pendingSegments = useFocusSessionStore(
		(state) => state.pendingSegments,
	);
	const saveError = useFocusSessionStore((state) => state.saveError);
	const stop = useFocusSessionStore((state) => state.stop);
	const retrySave = useFocusSessionStore((state) => state.retrySave);

	const [ending, setEnding] = useState<EndingSession | null>(null);
	const returningRef = useRef(false);

	const activeHabitId = session?.habitId ?? ending?.habitId;
	const { elapsedMs } = useFocusElapsed(activeHabitId);

	const enter = useSharedValue(0);
	const contentStyle = useAnimatedStyle(() => ({
		opacity: enter.get(),
		transform: [{ scale: 0.985 + enter.get() * 0.015 }],
	}));

	useEffect(() => {
		enter.set(
			reduceMotion
				? 1
				: withTiming(1, {
						duration: 180,
						easing: Easing.out(Easing.quad),
					}),
		);
	}, [enter, reduceMotion]);

	const returnToHabit = useCallback(
		(habitId: string) => {
			if (returningRef.current) {
				return;
			}

			returningRef.current = true;
			router.dismissTo({
				pathname: "/habits/[id]",
				params: { id: habitId },
			});
		},
		[router],
	);

	useEffect(() => {
		if (session || ending || returningRef.current) {
			return;
		}

		// Defer one task so the root provider's mount effect can restore a
		// native session before a cold-start deep link decides there is
		// nothing to show.
		const timer = setTimeout(() => {
			if (returningRef.current || useFocusSessionStore.getState().session) {
				return;
			}

			returningRef.current = true;
			router.dismissTo("/habits");
		}, 0);

		return () => clearTimeout(timer);
	}, [ending, router, session]);

	useEffect(() => {
		if (!ending || returningRef.current) {
			return;
		}

		if (ending.segmentId === null) {
			returnToHabit(ending.habitId);
			return;
		}

		const stillPending = pendingSegments.some(
			(segment) => segment.id === ending.segmentId,
		);

		if (!stillPending) {
			returnToHabit(ending.habitId);
		}
	}, [ending, pendingSegments, returnToHabit]);

	const handleStop = () => {
		// Read the store directly so a double tap cannot finalize twice with a
		// stale session from the previous render.
		const current = useFocusSessionStore.getState().session;

		if (!current || ending) {
			return;
		}

		const segment = stop();

		setEnding({
			habitId: current.habitId,
			habitName: current.habitName,
			startedAt: current.startedAt,
			elapsedMs: segment
				? Math.max(0, segment.endedAt - segment.startedAt)
				: elapsedMs,
			segmentId: segment?.id ?? null,
		});
	};

	const isEndingSegmentPending =
		ending?.segmentId != null &&
		pendingSegments.some((segment) => segment.id === ending.segmentId);
	const saveFailed = isEndingSegmentPending && saveError !== null;
	const isSaving = Boolean(ending) && !saveFailed;
	const controlsDisabled = Boolean(ending);

	const handleMinimize = useCallback(() => {
		if (returningRef.current || isSaving) {
			return;
		}

		returningRef.current = true;

		if (router.canGoBack()) {
			router.back();
			return;
		}

		router.dismissTo("/habits");
	}, [isSaving, router]);

	useFocusEffect(
		useCallback(() => {
			if (Platform.OS !== "android") {
				return;
			}

			const subscription = BackHandler.addEventListener(
				"hardwareBackPress",
				() => {
					handleMinimize();
					return true;
				},
			);

			return () => subscription.remove();
		}, [handleMinimize]),
	);

	const habitName = session?.habitName ?? ending?.habitName ?? "";
	const startedAt = session?.startedAt ?? ending?.startedAt;
	const displayElapsedMs = ending ? ending.elapsedMs : elapsedMs;
	const iconColor = isDark ? "#000000" : "#ffffff";
	const arrowColor = isDark ? "#ffffff" : "#000000";
	const horizontalInsets = {
		paddingLeft: Math.max(44, insets.left),
		paddingRight: Math.max(44, insets.right),
	};
	// The fixed vertical content (top padding, header, clock, status slot,
	// controls, indicator, bottom padding) is 317px. Keep 12px above the home
	// indicator and only use the board's full 56px gap when the landscape
	// height allows it (the 844×390 board does).
	const clockMarginTop = Math.min(56, Math.max(0, windowHeight - 329));

	return (
		<View className="flex-1 bg-background">
			<StatusBar hidden />

			{session || ending ? (
				<Animated.View className="flex-1" style={contentStyle}>
					<View className="flex-1 pb-[10px] pt-3">
						<View
							className="h-11 flex-row items-center justify-between"
							style={horizontalInsets}
						>
							<Text
								accessibilityRole="header"
								numberOfLines={1}
								className="mr-4 flex-1 font-inter text-[11px] font-bold uppercase leading-[13px] tracking-[1.32px] text-foreground"
							>
								FOCUS SESSION · {habitName.toUpperCase()}
							</Text>

							<Pressable
								accessibilityLabel="Minimize timer"
								accessibilityRole="button"
								disabled={isSaving}
								onPress={handleMinimize}
								className="h-11 w-11 items-center justify-center active:opacity-60"
								style={isSaving ? { opacity: 0.4 } : undefined}
							>
								<MinimizeGlyph color={arrowColor} />
							</Pressable>
						</View>

						<View
							className="items-center"
							style={{ marginTop: clockMarginTop }}
						>
							<View style={isSaving ? { opacity: 0.6 } : undefined}>
								<FlipClock
									stopwatch
									elapsedMs={displayElapsedMs}
									isRunning
									shade="primary"
									size="fullscreen"
								/>
							</View>

							<View
								className={cn(
									"w-full items-center",
									saveFailed ? "mt-[18px] h-[52px]" : "mt-6 h-[46px]",
								)}
							>
								{saveFailed ? (
									<View
										accessibilityLiveRegion="polite"
										className="h-[52px] w-[342px] flex-row items-center justify-between border border-foreground px-3"
										role="alert"
									>
										<View className="flex-1 pr-3">
											<Text className="font-inter text-[11px] font-bold uppercase leading-[13px] tracking-[1.32px] text-foreground">
												{"COULDN'T SAVE"}
											</Text>
											<Text
												numberOfLines={2}
												className="mt-1 font-inter text-[12px] leading-[14px] text-muted-foreground"
											>
												RETRY MAY DUPLICATE THIS SESSION
											</Text>
										</View>

										<Pressable
											accessibilityLabel="Retry saving session"
											accessibilityRole="button"
											onPress={retrySave}
											hitSlop={10}
											className="py-2 active:opacity-60"
										>
											<Text className="font-inter text-[10px] font-bold uppercase tracking-[1.2px] text-foreground underline">
												RETRY
											</Text>
										</Pressable>
									</View>
								) : (
									<Text
										accessibilityLiveRegion="polite"
										className={cn(
											"font-inter text-[11px] leading-[13px] text-muted-foreground",
											isSaving && "font-semibold",
										)}
									>
										{isSaving
											? "SAVING…"
											: startedAt
												? `STARTED ${formatStartedAt(startedAt)}`
												: ""}
									</Text>
								)}
							</View>
						</View>

						<View className="flex-row items-center justify-center gap-6">
							<Pressable
								accessibilityLabel="Stop focus session"
								accessibilityRole="button"
								disabled={controlsDisabled}
								onPress={handleStop}
								className="h-16 w-16 items-center justify-center rounded-full bg-foreground active:opacity-80"
								style={controlsDisabled ? { opacity: 0.4 } : undefined}
							>
								<Fontisto name="pause" size={20} color={iconColor} />
							</Pressable>

							<Button
								accessibilityLabel="End focus session"
								disabled={controlsDisabled}
								onPress={handleStop}
								className="h-[52px] w-[342px] rounded-none p-0"
								style={{ width: 342, height: 52 }}
							>
								<Text className="font-inter text-[11px] font-bold uppercase tracking-[1.32px]">
									END SESSION
								</Text>
							</Button>
						</View>

						<View className="flex-1" />

						<View className="items-center">
							<View className="h-[5px] w-[140px] rounded-full bg-foreground" />
						</View>
					</View>
				</Animated.View>
			) : null}
		</View>
	);
}
