import { useAppTheme } from "@/components/app-theme-provider";
import { Text } from "@/components/ui/text";
import { useFocusElapsed } from "@/hooks/focus/use-focus-elapsed";
import { formatDuration } from "@/lib/format-duration";
import {
	type FocusSession,
	useFocusSessionStore,
} from "@/stores/focus-session-store";
import AntDesign from "@expo/vector-icons/AntDesign";
import Fontisto from "@expo/vector-icons/Fontisto";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
	type LayoutChangeEvent,
	Pressable,
	useWindowDimensions,
	View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
	useAnimatedStyle,
	useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const OVERLAY_MARGIN = 12;
const TAB_BAR_ALLOWANCE = 76;

export function FocusOverlay({ session }: { session: FocusSession }) {
	const { isDark } = useAppTheme();
	const router = useRouter();
	const insets = useSafeAreaInsets();
	const { width, height } = useWindowDimensions();
	const { elapsedMs, isRunning } = useFocusElapsed(session.habitId);
	const close = useFocusSessionStore((state) => state.close);
	const toggleHabit = useFocusSessionStore((state) => state.toggleHabit);

	const [size, setSize] = useState({ width: 240, height: 118 });
	const translateX = useSharedValue(
		Math.max(OVERLAY_MARGIN, width - 240 - OVERLAY_MARGIN),
	);
	const translateY = useSharedValue(
		Math.max(
			insets.top + OVERLAY_MARGIN,
			height - 118 - insets.bottom - TAB_BAR_ALLOWANCE,
		),
	);
	const startX = useSharedValue(0);
	const startY = useSharedValue(0);
	const initialized = useRef(false);

	const maxX = Math.max(OVERLAY_MARGIN, width - size.width - OVERLAY_MARGIN);
	const minY = insets.top + OVERLAY_MARGIN;
	const maxY = Math.max(
		minY,
		height - size.height - insets.bottom - TAB_BAR_ALLOWANCE,
	);

	useEffect(() => {
		if (!initialized.current) {
			initialized.current = true;
			translateX.set(maxX);
			translateY.set(maxY);
			return;
		}

		translateX.set(Math.min(Math.max(translateX.get(), OVERLAY_MARGIN), maxX));
		translateY.set(Math.min(Math.max(translateY.get(), minY), maxY));
	}, [maxX, maxY, minY, translateX, translateY]);

	const pan = Gesture.Pan()
		.minDistance(6)
		.onStart(() => {
			startX.set(translateX.get());
			startY.set(translateY.get());
		})
		.onUpdate((event) => {
			translateX.set(
				Math.min(
					Math.max(startX.get() + event.translationX, OVERLAY_MARGIN),
					maxX,
				),
			);
			translateY.set(
				Math.min(Math.max(startY.get() + event.translationY, minY), maxY),
			);
		});

	const animatedStyle = useAnimatedStyle(() => ({
		transform: [
			{ translateX: translateX.get() },
			{ translateY: translateY.get() },
		],
	}));

	const handleLayout = (event: LayoutChangeEvent) => {
		const { width: layoutWidth, height: layoutHeight } =
			event.nativeEvent.layout;

		setSize((current) =>
			current.width === layoutWidth && current.height === layoutHeight
				? current
				: { width: layoutWidth, height: layoutHeight },
		);
	};

	const handleToggle = () => {
		toggleHabit({ id: session.habitId, name: session.habitName });
	};

	const handleOpen = () => {
		router.push({
			pathname: "/habits/[id]",
			params: { id: session.habitId },
		});
	};

	const iconColor = isDark ? "#000000" : "#ffffff";
	const mutedIconColor = isDark ? "#ffffff" : "#000000";
	const elapsedSeconds = Math.floor(elapsedMs / 1000);

	return (
		<GestureDetector gesture={pan}>
			<Animated.View
				className="border-border bg-card absolute rounded-xl border p-3 shadow-lg"
				style={[
					animatedStyle,
					{ width: Math.min(260, width - OVERLAY_MARGIN * 2) },
				]}
				onLayout={handleLayout}
			>
				<View className="flex-row items-center justify-between gap-3">
					<View className="min-w-0 flex-1">
						<Text
							className="font-inter text-xs font-semibold uppercase text-muted-foreground"
							numberOfLines={1}
						>
							Focus session
						</Text>
						<Text
							className="font-inter text-sm font-semibold text-card-foreground"
							numberOfLines={1}
						>
							{session.habitName}
						</Text>
					</View>

					<Pressable
						accessibilityLabel="Close focus session"
						accessibilityRole="button"
						hitSlop={10}
						onPress={() => close()}
						className="active:opacity-60"
					>
						<AntDesign name="close" size={18} color={mutedIconColor} />
					</Pressable>
				</View>

				<Text
					accessibilityLabel={`${elapsedSeconds} seconds elapsed`}
					accessibilityRole="timer"
					className="mt-2 font-mono text-2xl font-bold text-card-foreground"
				>
					{formatDuration(elapsedSeconds)}
				</Text>

				<View className="mt-3 flex-row items-center justify-between gap-2">
					<Pressable
						accessibilityLabel={
							isRunning ? "Pause focus session" : "Resume focus session"
						}
						accessibilityRole="button"
						onPress={handleToggle}
						className="bg-foreground flex-row items-center gap-2 rounded-full px-3 py-1.5 active:opacity-80"
					>
						<Fontisto
							name={isRunning ? "pause" : "play"}
							size={12}
							color={iconColor}
						/>
						<Text className="font-inter text-xs font-semibold text-background">
							{isRunning ? "Pause" : "Resume"}
						</Text>
					</Pressable>

					<Pressable
						accessibilityLabel="Open habit"
						accessibilityRole="button"
						onPress={handleOpen}
						className="flex-row items-center gap-1 rounded-full px-2 py-1.5 active:opacity-60"
					>
						<Text className="font-inter text-xs font-semibold text-card-foreground">
							Open
						</Text>
						<AntDesign name="arrow-right" size={14} color={mutedIconColor} />
					</Pressable>
				</View>
			</Animated.View>
		</GestureDetector>
	);
}
