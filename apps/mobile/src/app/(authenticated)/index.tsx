import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";

export default function HabitsScreen() {
	return (
		<ThemedView>
			<SafeAreaView>
				<ThemedText>Hello World!</ThemedText>
				<Button>
					<Text>Habits</Text>
				</Button>
			</SafeAreaView>
		</ThemedView>
	);
}
