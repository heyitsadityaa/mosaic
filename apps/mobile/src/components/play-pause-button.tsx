import Fontisto from "@expo/vector-icons/Fontisto";
import { useColorScheme } from "react-native";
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
	const colorScheme = useColorScheme();
	const iconColor = colorScheme === "dark" ? "#000000" : "#ffffff";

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
				color={iconColor}
			/>
		</Button>
	);
}
