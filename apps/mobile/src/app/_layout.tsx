import "../global.css";

import { AppThemeProvider } from "@/components/app-theme-provider";
import { authClient } from "@/lib/auth";
import { queryClient } from "@/lib/query-client";
import { PortalHost } from "@rn-primitives/portal";
import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import * as Sentry from "@sentry/react-native";

Sentry.init({
	dsn: "https://020c74e863063f99dd1c844272a857d6@o4507697800085504.ingest.de.sentry.io/4512470969221200",

	// Adds more context data to events (IP address, cookies, user, etc.)
	// For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
	sendDefaultPii: true,

	// Enable Logs
	enableLogs: true,

	// Configure Session Replay
	replaysSessionSampleRate: 0.1,
	replaysOnErrorSampleRate: 1,
	integrations: [
		Sentry.mobileReplayIntegration(),
		Sentry.feedbackIntegration(),
	],

	// uncomment the line below to enable Spotlight (https://spotlightjs.com)
	// spotlight: __DEV__,
});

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
		<AppThemeProvider>
			<QueryClientProvider client={queryClient}>
				<Stack screenOptions={{ headerShown: false }}>
					<Stack.Protected guard={!resolved || !session}>
						<Stack.Screen name="index" />
					</Stack.Protected>
					<Stack.Protected guard={!resolved || Boolean(session)}>
						<Stack.Screen name="(authenticated)" />
					</Stack.Protected>
				</Stack>
				<PortalHost />
			</QueryClientProvider>
		</AppThemeProvider>
	);
}
