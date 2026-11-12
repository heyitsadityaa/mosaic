import { useColorScheme } from "@/hooks/use-color-scheme.web";
import { authClient } from "@/lib/auth";
import { cn } from "@/lib/utils";
import type * as AvatarPrimitive from "@rn-primitives/avatar";
import { cva, type VariantProps } from "class-variance-authority";
import { ActivityIndicator } from "react-native";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Text } from "./ui/text";

const avatarVariants = cva("rounded-full", {
	variants: {
		variant: {
			default: "border-2 border-background",
			outline: "border-2 border-lime-500",
		},
		size: {
			default: "size-10",
			lg: "size-20",
		},
	},
	defaultVariants: {
		variant: "default",
		size: "default",
	},
});

const avatarTextVariants = cva("", {
	variants: {
		size: {
			default: "text-xs",
			lg: "text-2xl",
		},
	},
	defaultVariants: {
		size: "default",
	},
});

type AvatarProps = React.ComponentProps<typeof AvatarPrimitive.Image> &
	VariantProps<typeof avatarVariants>;

export default function UserAvatar({
	className,
	variant,
	size,
	...props
}: AvatarProps) {
	const { data: session, isPending } = authClient.useSession();
	const user = session?.user;
	const colorScheme = useColorScheme();
	if (isPending || !user) {
		return (
			<Avatar
				alt="avatar"
				className={cn(
					avatarVariants({ variant, size, className }),
					"items-center justify-center",
				)}
			>
				<ActivityIndicator
					size={size === "lg" ? "large" : "small"}
					color={colorScheme === "dark" ? "#ffffff" : "#000000"}
				/>
			</Avatar>
		);
	}

	const nameInitials =
		user.name
			.split(/\s+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((part) => part.charAt(0).toUpperCase())
			.join("") || "?";

	return (
		<Avatar
			alt={user.name}
			{...props}
			className={cn(avatarVariants({ variant, size, className }))}
		>
			<AvatarImage source={user.image ? { uri: user.image } : undefined} />
			<AvatarFallback className="flex items-center justify-center">
				<Text className={avatarTextVariants({ size })}>{nameInitials}</Text>
			</AvatarFallback>
		</Avatar>
	);
}
