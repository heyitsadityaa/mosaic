import Fontisto from "@expo/vector-icons/Fontisto";
import { useState } from "react";
import { useColorScheme } from "react-native";
import { Button } from "./ui/button";

export function PlayPauseButton({ size }: { size: 16 | 20 }) {
	const colorScheme = useColorScheme();
	const [toggle, setToggle] = useState<"Play" | "Pause">("Pause");

	const handleToggle = () => {
		setToggle((current) => (current === "Pause" ? "Play" : "Pause"));
	};

	return (
		<Button
			size="icon"
			className="bg-foreground flex items-center justify-center rounded-full p-0"
			onPress={handleToggle}
		>
			{toggle === "Pause" ? (
				<Fontisto
					name="play"
					size={size}
					color={colorScheme === "dark" ? "#000000" : "#ffffff"}
				/>
			) : (
				<Fontisto
					name="pause"
					size={size}
					color={colorScheme === "dark" ? "#000000" : "#ffffff"}
				/>
			)}
		</Button>
	);
}
