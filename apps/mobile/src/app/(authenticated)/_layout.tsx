import { Stack } from "expo-router";

export default function AuthenticatedLayout() {
	return (
		<Stack screenOptions={{ headerShown: false, orientation: "portrait" }}>
			<Stack.Screen name="(tabs)" />
			<Stack.Screen name="habits/[id]" />
			<Stack.Screen
				name="timer"
				options={{
					orientation: "landscape",
					statusBarHidden: true,
					navigationBarHidden: true,
					autoHideHomeIndicator: true,
					gestureEnabled: false,
					animation: "fade",
					animationDuration: 180,
				}}
			/>
		</Stack>
	);
}
