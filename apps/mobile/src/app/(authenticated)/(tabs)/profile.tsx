import {
	useAppTheme,
	type ThemePreference,
} from "@/components/app-theme-provider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Text } from "@/components/ui/text";
import UserAvatar from "@/components/user-avatar";
import { useListActiveHabit } from "@/hooks/habit/useListActiveHabit";
import { authClient } from "@/lib/auth";
import { queryClient } from "@/lib/query-client";
import { Redirect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
	const { preference, isDark, setPreference } = useAppTheme();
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

	return (
		<View className="flex-1 bg-background">
			<StatusBar style={isDark ? "light" : "dark"} />
			<SafeAreaView className="flex-1 px-6 pt-6">
				<View className="gap-4 py-8">
					{/* 1. User Avatar Skeleton */}
					{isSessionLoading ? (
						<Skeleton className="size-20 rounded-full" />
					) : (
						<UserAvatar variant="outline" size="lg" />
					)}

					{/* 2. User Name & Email Skeletons */}
					<View className="gap-y-1">
						{isSessionLoading ? (
							<>
								<Skeleton className="h-[30px] w-48 rounded-md" />
								<Skeleton className="h-[22px] w-60 rounded-md" />
							</>
						) : (
							<>
								<Text className="font-inter font-bold text-3xl -tracking-[0.48] leading-[30px]">
									{user?.name}
								</Text>
								<Text className="font-inter font-medium text-[15px] -tracking-[0.48] leading-[22px] text-muted-foreground">
									{user?.email}
								</Text>
							</>
						)}
					</View>
				</View>

				<Separator className="mb-3" />

				<View className="gap-4">
					<View className="gap-4">
						<View className="flex-row justify-between items-center">
							<Text className="text-sm font-inter font-normal text-muted-foreground">
								PROVIDER
							</Text>
							<Text className="font-inter font-semibold leading-5">Google</Text>
						</View>

						<Separator />

						<View className="flex-row justify-between items-center">
							<Text className="text-sm font-inter font-normal text-muted-foreground">
								TIMEZONE
							</Text>
							<Text className="font-inter font-semibold leading-5">
								Asia/Kolkata
							</Text>
						</View>

						<Separator />

						<View className="flex-row justify-between items-center">
							<Text className="text-sm font-inter font-normal text-muted-foreground">
								WEEK START
							</Text>
							<Text className="font-inter font-semibold leading-5">Monday</Text>
						</View>

						<Separator />

						{/* Interactive immediately */}
						<View className="flex-row justify-between items-center">
							<Text className="text-sm font-inter font-normal text-muted-foreground">
								APPEARANCE
							</Text>
							<Tabs
								value={preference}
								onValueChange={(value) =>
									setPreference(value as ThemePreference)
								}
								className="items-start"
							>
								<TabsList variant="compact">
									<TabsTrigger value="light" variant="compact">
										<Text className="font-inter text-[9px] uppercase tracking-[1px]">
											Light
										</Text>
									</TabsTrigger>
									<TabsTrigger value="dark" variant="compact">
										<Text className="font-inter text-[9px] uppercase tracking-[1px]">
											Dark
										</Text>
									</TabsTrigger>
									<TabsTrigger value="system" variant="compact">
										<Text className="font-inter text-[9px] uppercase tracking-[1px]">
											System
										</Text>
									</TabsTrigger>
								</TabsList>
							</Tabs>
						</View>

						<Separator />

						{/* 3. Habits Length Skeleton (loads independently from session) */}
						<View className="flex-row justify-between items-center">
							<Text className="text-sm font-inter font-normal text-muted-foreground">
								HABITS
							</Text>
							{isHabitsLoading ? (
								<Skeleton className="h-5 w-8" />
							) : (
								<Text className="font-inter font-semibold leading-5">
									{habits?.length ?? "—"}
								</Text>
							)}
						</View>

						<Separator />

						<Text className="font-inter text-xs font-normal break-words text-muted-foreground">
							Appearance is editable. Timezone changes and more providers come
							later.
						</Text>
					</View>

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
							{isSigningOut ? (
								<ActivityIndicator color={isDark ? "#ffffff" : "#000000"} />
							) : (
								<Text>Sign out</Text>
							)}
						</Button>
					)}

					{error ? <Text className="text-destructive">{error}</Text> : null}
				</View>
			</SafeAreaView>
		</View>
	);
}
