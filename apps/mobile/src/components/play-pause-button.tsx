import Fontisto from "@expo/vector-icons/Fontisto";
import { useAppTheme } from "@/components/app-theme-provider";
import { Button } from "./ui/button";

export function PlayPauseButton({
	size,
	isRunning,
	onPress,
}: {
	size: 10 | 14;
	isRunning: boolean;
	onPress: () => void;
}) {
	const { isDark } = useAppTheme();

	return (
		<Button
			size="icon"
			className="bg-foreground p-0 flex items-center justify-center rounded-full"
			style={{ width: size * 4, height: size * 4 }}
			onPress={onPress}
		>
			<Fontisto
				name={isRunning ? "pause" : "play"}
				size={size * 1.2}
				color={isDark ? "#000000" : "#ffffff"}
			/>
		</Button>
	);
}
