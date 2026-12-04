import { Text } from "@/components/ui/text";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function OverlayPermissionBanner({
	onEnable,
	onDismiss,
}: {
	onEnable: () => void;
	onDismiss: () => void;
}) {
	const insets = useSafeAreaInsets();

	return (
		<View
			className="border-border bg-card absolute left-4 right-4 rounded-xl border p-4 shadow-lg"
			style={{ top: insets.top + 8 }}
		>
			<Text className="font-inter text-sm font-semibold text-card-foreground">
				Show the timer over other apps
			</Text>
			<Text className="mt-1 font-inter text-xs leading-5 text-muted-foreground">
				Allow overlay access so your focus timer stays visible when you leave
				Mosaic. The clock keeps running even if you skip this.
			</Text>

			<View className="mt-3 flex-row items-center justify-end gap-4">
				<Pressable
					accessibilityRole="button"
					onPress={onDismiss}
					className="active:opacity-60"
				>
					<Text className="font-inter text-sm text-muted-foreground">
						Not now
					</Text>
				</Pressable>
				<Pressable
					accessibilityRole="button"
					onPress={onEnable}
					className="active:opacity-60"
				>
					<Text className="font-inter text-sm font-semibold text-foreground">
						Enable
					</Text>
				</Pressable>
			</View>
		</View>
	);
}
