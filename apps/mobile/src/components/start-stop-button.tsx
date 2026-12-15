import Fontisto from "@expo/vector-icons/Fontisto";
import { useAppTheme } from "@/components/app-theme-provider";
import type { GestureResponderEvent } from "react-native";
import { Button } from "./ui/button";

export function StartStopButton({
	size,
	isRunning,
	onToggle,
	stopPropagation = false,
}: {
	size: 10 | 14;
	isRunning: boolean;
	onToggle: () => void;
	/** Prevent a parent Pressable (such as a habit card) from also firing. */
	stopPropagation?: boolean;
}) {
	const { isDark } = useAppTheme();

	const handlePress = (event: GestureResponderEvent) => {
		if (stopPropagation) {
			event.stopPropagation();
		}

		onToggle();
	};

	return (
		<Button
			size="icon"
			className="bg-foreground p-0 flex items-center justify-center rounded-full"
			style={{ width: size * 4, height: size * 4 }}
			onPress={handlePress}
			accessibilityLabel={
				isRunning ? "Stop focus session" : "Start focus session"
			}
		>
			<Fontisto
				name={isRunning ? "pause" : "play"}
				size={size * 1.2}
				color={isDark ? "#000000" : "#ffffff"}
			/>
		</Button>
	);
}
