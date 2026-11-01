import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export default function HabitsScreen() {
	return (
		<ThemedView>
			<SafeAreaView className="flex items-center justify-center h-full w-full">
				<ThemedText className="">Hello World!</ThemedText>
			</SafeAreaView>
		</ThemedView>
	);
}
