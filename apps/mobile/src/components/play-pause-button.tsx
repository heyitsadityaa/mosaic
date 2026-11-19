import Fontisto from "@expo/vector-icons/Fontisto";
import { useState } from "react";
import { useColorScheme } from "react-native";
import { Button } from "./ui/button";

export function PlayPauseButton({ size }: { size: 10 | 14 }) {
	const colorScheme = useColorScheme();
	const [toggle, setToggle] = useState<"Play" | "Pause">("Pause");

	const handleToggle = () => {
		setToggle((current) => (current === "Pause" ? "Play" : "Pause"));
	};

	return (
		<Button
			size="icon"
			className={`bg-foreground p-0 flex items-center justify-center rounded-full`}
			style={{ width: size * 4, height: size * 4 }}
			onPress={handleToggle}
		>
			{toggle === "Pause" ? (
				<Fontisto
					name="play"
					size={size * 1.2}
					color={colorScheme === "dark" ? "#000000" : "#ffffff"}
				/>
			) : (
				<Fontisto
					name="pause"
					size={size * 1.2}
					color={colorScheme === "dark" ? "#000000" : "#ffffff"}
				/>
			)}
		</Button>
	);
}
