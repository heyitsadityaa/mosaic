import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedView } from "@/components/themed-view";
import { Text } from "@/components/ui/text";

export default function HabitsScreen() {
	return (
		<ThemedView>
			<SafeAreaView className="flex items-center justify-center h-full w-full">
				<Text className="font-mono-semibold text-2xl">Coming Soon!</Text>
			</SafeAreaView>
		</ThemedView>
	);
}
