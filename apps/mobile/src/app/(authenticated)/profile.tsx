import { Redirect } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Appearance } from "react-native";
import {
	SafeAreaView,
	useSafeAreaInsets,
} from "react-native-safe-area-context";

import { ThemedView } from "@/components/themed-view";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Text } from "@/components/ui/text";
import UserAvatar from "@/components/user-avatar";
import { authClient } from "@/lib/auth";
import { StatusBar } from "expo-status-bar";

export default function ProfileScreen() {
	const insets = useSafeAreaInsets();
	const [themePreference, setThemePreference] = useState("system");
	const { data: session, isPending } = authClient.useSession();
	const [isSigningOut, setIsSigningOut] = useState(false);
	const [error, setError] = useState<string | null>(null);
	// The root guard already keeps unauthenticated users on sign-in; this is a
	// second line of defence for direct navigation to /profile.
	if (isPending) {
		return (
			<ThemedView>
				<SafeAreaView className="h-full w-full flex items-center justify-center">
					<StatusBar />
					<ActivityIndicator />
				</SafeAreaView>
			</ThemedView>
		);
	}

	if (!session) {
		return <Redirect href="/sign-in" />;
	}

	const { user } = session;

	async function handleSignOut() {
		setIsSigningOut(true);
		setError(null);
		try {
			await authClient.signOut();
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Unable to sign out");
			setIsSigningOut(false);
		}
	}

	function handleThemeChange(preference: string) {
		setThemePreference(preference);
		const colorScheme =
			preference === "light"
				? "light"
				: preference === "dark"
					? "dark"
					: "unspecified";
		Appearance.setColorScheme(colorScheme);
	}

	return (
		<ThemedView className="flex-1 px-6" style={{ paddingTop: insets.top }}>
			<StatusBar />

			<SafeAreaView>
				<ThemedView className="gap-4 py-8">
					<UserAvatar variant="outline" size="lg" />

					<ThemedView className="gap-y-1">
						<Text className="font-inter-bold text-3xl -tracking-[0.48] font-bold leading-[30px]">
							{user.name}
						</Text>
						<Text className="font-inter-medium font-normal text-[15px] -tracking-[0.48] leading-[22px] text-[#6b6b6b]">
							{user.email}
						</Text>
					</ThemedView>
				</ThemedView>

				<Separator className="mb-3" />

				<ThemedView className="gap-4">
					<ThemedView className="gap-4">
						<ThemedView className="flex-row justify-between items-center">
							<Text className="text-sm font-inter font-normal text-[#6b6b6b]">
								PROVIDER
							</Text>

							<Text className="font-inter-semibold font-semibold leading-5">
								Google
							</Text>
						</ThemedView>

						<Separator />

						<ThemedView className="flex-row justify-between items-center">
							<Text className="text-sm font-inter font-normal text-[#6b6b6b]">
								TIMEZONE
							</Text>
							<Text className="font-inter-semibold font-semibold leading-5">
								Asia/Kolkata
							</Text>
						</ThemedView>

						<Separator />

						<ThemedView className="flex-row justify-between items-center">
							<Text className="text-sm font-inter font-normal text-[#6b6b6b]">
								WEEK START
							</Text>
							<Text className="font-inter-semibold font-semibold leading-5">
								Monday
							</Text>
						</ThemedView>

						<Separator />

						<ThemedView className="flex-row justify-between items-center">
							<Text className="text-sm font-inter font-normal text-[#6b6b6b]">
								APPEARANCE
							</Text>
							<Tabs
								value={themePreference}
								onValueChange={handleThemeChange}
								className="items-start"
							>
								<TabsList variant="compact">
									<TabsTrigger value="light" variant="compact">
										<Text>Light</Text>
									</TabsTrigger>
									<TabsTrigger value="dark" variant="compact">
										<Text>Dark</Text>
									</TabsTrigger>
									<TabsTrigger value="system" variant="compact">
										<Text>System</Text>
									</TabsTrigger>
								</TabsList>
							</Tabs>
						</ThemedView>

						<Separator />

						<ThemedView className="flex-row justify-between items-center">
							<Text className="text-sm font-inter font-normal text-[#6b6b6b]">
								HABITS
							</Text>
							<Text className="font-inter-semibold font-semibold leading-5">
								3
							</Text>
						</ThemedView>

						<Separator />

						<Text className="font-inter text-xs font-normal break-words text-[#6b6b6b]">
							Appearance is editable. Timezone changes and more providers come
							later.
						</Text>
					</ThemedView>

					<Button
						variant="outline"
						disabled={isSigningOut}
						onPress={handleSignOut}
						className="mt-12"
					>
						{isSigningOut ? <ActivityIndicator /> : <Text>Sign out</Text>}
					</Button>
					{error ? <Text className="text-destructive">{error}</Text> : null}
				</ThemedView>
			</SafeAreaView>
		</ThemedView>
	);
}
