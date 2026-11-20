import "../global.css";

import { authClient } from "@/lib/auth";
import { queryClient } from "@/lib/query-client";
import { PortalHost } from "@rn-primitives/portal";
import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { useColorScheme } from "react-native";

const fontMap = {
	"Inter-Regular": require("@/assets/fonts/Inter/Inter_18pt-Regular.ttf"),
	"Inter-Medium": require("@/assets/fonts/Inter/Inter_18pt-Medium.ttf"),
	"Inter-SemiBold": require("@/assets/fonts/Inter/Inter_18pt-SemiBold.ttf"),
	"Inter-Bold": require("@/assets/fonts/Inter/Inter_18pt-Bold.ttf"),
	"Inter-ExtraBold": require("@/assets/fonts/Inter/Inter_18pt-ExtraBold.ttf"),
	"JetBrainsMono-Regular": require("@/assets/fonts/JetBrainsMono/JetBrainsMono-Regular.ttf"),
	"JetBrainsMono-Medium": require("@/assets/fonts/JetBrainsMono/JetBrainsMono-Medium.ttf"),
	"JetBrainsMono-SemiBold": require("@/assets/fonts/JetBrainsMono/JetBrainsMono-SemiBold.ttf"),
	"JetBrainsMono-Bold": require("@/assets/fonts/JetBrainsMono/JetBrainsMono-Bold.ttf"),
	"JetBrainsMono-ExtraBold": require("@/assets/fonts/JetBrainsMono/JetBrainsMono-ExtraBold.ttf"),
};

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
	const colorScheme = useColorScheme();
	const { data: session, isPending } = authClient.useSession();
	const [fontsLoaded, fontError] = useFonts(fontMap);

	// Until the session resolves, register both trees. A Google sign-in returns
	// to the `/profile` deep link while the session is still being fetched, and
	// an unregistered group would make that URL unresolvable. The splash covers
	// this window; `profile` shows a spinner and then decides for itself.
	const resolved = !isPending && fontsLoaded;

	useEffect(() => {
		if (resolved || fontError) {
			SplashScreen.hideAsync();
		}
	}, [fontError, resolved]);

	if (fontError) {
		throw fontError;
	}

	return (
		<QueryClientProvider client={queryClient}>
			<ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
				<StatusBar />
				<Stack screenOptions={{ headerShown: false }}>
					<Stack.Protected guard={!resolved || !session}>
						<Stack.Screen name="index" />
					</Stack.Protected>
					<Stack.Protected guard={!resolved || Boolean(session)}>
						<Stack.Screen name="(authenticated)" />
					</Stack.Protected>
				</Stack>
				<PortalHost />
			</ThemeProvider>
		</QueryClientProvider>
	);
}
