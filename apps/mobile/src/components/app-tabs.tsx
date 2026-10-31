import { Tabs } from "expo-router";
import type { BottomTabBarProps } from "expo-router/build/react-navigation/bottom-tabs";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TAB_LABELS = {
	index: "HABITS",
	analytics: "ANALYTICS",
	profile: "PROFILE",
} as const;

function AppTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
	const insets = useSafeAreaInsets();

	return (
		<View
			className="border-border bg-background border-t px-6 pt-[14px]"
			style={{ paddingBottom: Math.max(insets.bottom, 8) }}
		>
			<View className="h-8 flex-row gap-2">
				{state.routes.map((route, index) => {
					const focused = state.index === index;
					const label =
						TAB_LABELS[route.name as keyof typeof TAB_LABELS] ?? route.name;
					const accessibilityLabel =
						descriptors[route.key]?.options.tabBarAccessibilityLabel ?? label;

					function handlePress() {
						const event = navigation.emit({
							type: "tabPress",
							target: route.key,
							canPreventDefault: true,
						});

						if (!focused && !event.defaultPrevented) {
							navigation.navigate(route.name, route.params);
						}
					}

					return (
						<Pressable
							accessibilityLabel={accessibilityLabel}
							accessibilityRole="tab"
							accessibilityState={{ selected: focused }}
							key={route.key}
							onPress={handlePress}
							className="flex-1 items-center gap-2 active:opacity-65"
						>
							<View
								className={`h-2 w-2 border ${
									focused
										? "border-foreground bg-foreground"
										: "border-muted-foreground bg-background"
								}`}
							/>
							<Text
								allowFontScaling={false}
								numberOfLines={1}
								adjustsFontSizeToFit={false}
								className={`text-center text-[11px] leading-[13.2px] tracking-[1.1px] ${
									focused
										? "font-inter-bold text-foreground"
										: "font-inter-medium text-muted-foreground"
								}`}
							>
								{label}
							</Text>
						</Pressable>
					);
				})}
			</View>
		</View>
	);
}

export default function AppTabs() {
	return (
		<Tabs
			tabBar={(props) => <AppTabBar {...props} />}
			screenOptions={{ headerShown: false }}
		>
			<Tabs.Screen name="index" />
			<Tabs.Screen name="analytics" />
			<Tabs.Screen name="profile" />
		</Tabs>
	);
}
