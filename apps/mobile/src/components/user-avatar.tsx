import { authClient } from "@/lib/auth";
import { ActivityIndicator } from "react-native";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Text } from "./ui/text";

export default function UserAvatar() {
	const { data: session, isPending } = authClient.useSession();
	const user = session?.user;

	if (isPending || !user) {
		return (
			<Avatar alt="avatar" className="flex items-center justify-center">
				<ActivityIndicator />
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
		<Avatar alt={user.name} className="h-20 w-20">
			<AvatarImage source={user.image ? { uri: user.image } : undefined} />
			<AvatarFallback>
				<Text>{nameInitials}</Text>
			</AvatarFallback>
		</Avatar>
	);
}
