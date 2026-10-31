import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

export default function HabitsScreen() {
	return (
		<ThemedView>
			<SafeAreaView>
				<ThemedText>Hello World!</ThemedText>
			</SafeAreaView>
		</ThemedView>
	);
}
