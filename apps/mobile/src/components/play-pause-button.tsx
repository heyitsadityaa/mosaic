import Fontisto from "@expo/vector-icons/Fontisto";
import { useState } from "react";
import { useColorScheme } from "react-native";
import { Button } from "./ui/button";

export function PlayPauseButton() {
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
					size={16}
					color={colorScheme === "dark" ? "#000000" : "#ffffff"}
				/>
			) : (
				<Fontisto
					name="pause"
					size={16}
					color={colorScheme === "dark" ? "#000000" : "#ffffff"}
				/>
			)}
		</Button>
	);
}
