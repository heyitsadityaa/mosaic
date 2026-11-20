import { Redirect } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Appearance } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedView } from "@/components/themed-view";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Text } from "@/components/ui/text";
import UserAvatar from "@/components/user-avatar";
import { useListActiveHabit } from "@/hooks/habit/useListActiveHabit";
import { authClient } from "@/lib/auth";
import { queryClient } from "@/lib/query-client";

export default function ProfileScreen() {
	const [themePreference, setThemePreference] = useState("system");
	const { data: session, isPending: isSessionLoading } =
		authClient.useSession();
	const { data: habits, isLoading: isHabitsLoading } = useListActiveHabit();
	const [isSigningOut, setIsSigningOut] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Only redirect once session check finishes and confirms no user is logged in
	if (!isSessionLoading && !session) {
		return <Redirect href={"/"} />;
	}

	const user = session?.user;

	async function handleSignOut() {
		setIsSigningOut(true);
		setError(null);
		try {
			await authClient.signOut();
			// Clear the cache when the user signs out, so one account never sees another's habits
			queryClient.clear();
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
		<ThemedView className="flex-1">
			<SafeAreaView className="px-6 pt-6 w-full h-full">
				<ThemedView className="gap-4 py-8">
					{/* 1. User Avatar Skeleton */}
					{isSessionLoading ? (
						<Skeleton className="size-20 rounded-full" />
					) : (
						<UserAvatar variant="outline" size="lg" />
					)}

					{/* 2. User Name & Email Skeletons */}
					<ThemedView className="gap-y-1">
						{isSessionLoading ? (
							<>
								<Skeleton className="h-[30px] w-48 rounded-md" />
								<Skeleton className="h-[22px] w-60 rounded-md" />
							</>
						) : (
							<>
								<Text className="font-inter-bold text-3xl -tracking-[0.48] font-bold leading-[30px]">
									{user?.name}
								</Text>
								<Text className="font-inter font-medium text-[15px] -tracking-[0.48] leading-[22px] text-[#6b6b6b]">
									{user?.email}
								</Text>
							</>
						)}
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

						{/* Interactive immediately */}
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

						{/* 3. Habits Length Skeleton (loads independently from session) */}
						<ThemedView className="flex-row justify-between items-center">
							<Text className="text-sm font-inter font-normal text-[#6b6b6b]">
								HABITS
							</Text>
							{isHabitsLoading ? (
								<Skeleton className="h-5 w-8" />
							) : (
								<Text className="font-inter font-semibold leading-5">
									{habits?.length ?? "—"}
								</Text>
							)}
						</ThemedView>

						<Separator />

						<Text className="font-inter text-xs font-normal break-words text-[#6b6b6b]">
							Appearance is editable. Timezone changes and more providers come
							later.
						</Text>
					</ThemedView>

					{/* 4. Sign Out Button Skeleton */}
					{isSessionLoading ? (
						<Skeleton className="h-14 px-4 py-2 mt-12" />
					) : (
						<Button
							variant="outline"
							disabled={isSigningOut}
							onPress={handleSignOut}
							className="mt-12"
						>
							{isSigningOut ? <ActivityIndicator /> : <Text>Sign out</Text>}
						</Button>
					)}

					{error ? <Text className="text-destructive">{error}</Text> : null}
				</ThemedView>
			</SafeAreaView>
		</ThemedView>
	);
}
