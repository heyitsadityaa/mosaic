import { withLayoutContext } from "expo-router";
import {
	createMaterialTopTabNavigator,
	type MaterialTopTabBarProps,
	type MaterialTopTabNavigationEventMap,
	type MaterialTopTabNavigationOptions,
} from "expo-router/js-top-tabs";
import type { Route, TabNavigationState } from "expo-router/react-navigation";
import { useState } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type TabParamList = {
	habits: undefined;
	analytics: undefined;
	profile: undefined;
};

const { Navigator } = createMaterialTopTabNavigator<TabParamList>();

const SwipeableTabs = withLayoutContext<
	MaterialTopTabNavigationOptions,
	typeof Navigator,
	TabNavigationState<TabParamList>,
	MaterialTopTabNavigationEventMap
>(Navigator);

const TAB_LABELS = {
	habits: "HABITS",
	analytics: "ANALYTICS",
	profile: "PROFILE",
} as const;

export default function TabsLayout() {
	return (
		<SwipeableTabs
			tabBarPosition="bottom"
			tabBar={(props: MaterialTopTabBarProps) => <AppTabBar {...props} />}
			screenOptions={{
				swipeEnabled: true,
				animationEnabled: true,
			}}
		>
			<SwipeableTabs.Screen name="habits" />
			<SwipeableTabs.Screen name="analytics" />
			<SwipeableTabs.Screen name="profile" />
		</SwipeableTabs>
	);
}

function AppTabBar({
	state,
	descriptors,
	navigation,
	position,
}: MaterialTopTabBarProps) {
	const insets = useSafeAreaInsets();
	const [rowWidth, setRowWidth] = useState(0);

	const tabCount = state.routes.length;
	const tabWidth = rowWidth > 0 ? rowWidth / tabCount : 0;

	// Interpolates smoothly in real time as the user drags between screens
	const translateX = position.interpolate({
		inputRange: state.routes.map((_route: Route<string>, i: number) => i),
		outputRange: state.routes.map(
			(_route: Route<string>, i: number) => i * tabWidth,
		),
		extrapolate: "clamp",
	});

	return (
		<View
			className="border-border bg-background border-t px-4 pt-[14px]"
			style={{ paddingBottom: Math.max(insets.bottom, 8) }}
		>
			<View
				className="relative h-8 flex-row items-center"
				onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}
			>
				{/* Sliding active indicator bar along the top border */}
				{tabWidth > 0 && (
					<Animated.View
						className="bg-foreground absolute -top-[15px] h-[2px]"
						style={{
							width: tabWidth * 0.5,
							left: tabWidth * 0.25,
							transform: [{ translateX }],
						}}
					/>
				)}

				{state.routes.map((route: Route<string>, index: number) => {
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
							key={route.key}
							accessibilityLabel={accessibilityLabel}
							accessibilityRole="tab"
							accessibilityState={{ selected: focused }}
							onPress={handlePress}
							className="flex-1 items-center justify-center gap-2 active:opacity-65"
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
								adjustsFontSizeToFit
								minimumFontScale={0.75}
								className={`text-center text-[11px] leading-[13px] tracking-[1px] ${
									focused
										? "font-inter font-bold text-foreground"
										: "font-inter font-medium text-muted-foreground"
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
