import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { memo, useEffect, useState } from "react";
import { Text, View, type ViewProps } from "react-native";
import Animated, {
	Easing,
	useAnimatedStyle,
	useSharedValue,
	withDelay,
	withTiming,
} from "react-native-reanimated";

const flipUnitVariants = cva("", {
	variants: {
		size: {
			sm: "w-10 h-14",
			md: "w-14 h-20",
			lg: "w-[68px] h-24",
			xl: "w-[88px] h-32",
		},
		variant: {
			default: "bg-primary",
			secondary: "bg-secondary",
			destructive: "bg-destructive",
			outline: "border border-input bg-background",
			muted: "bg-muted",
		},
	},
	defaultVariants: {
		size: "md",
		variant: "default",
	},
});

const digitTextVariants = cva("absolute left-0 right-0 text-center font-mono-semibold", {
	variants: {
		size: {
			sm: "text-3xl text-primary-foreground",
			md: "text-5xl text-primary-foreground",
			lg: "text-6xl text-primary-foreground",
			xl: "text-8xl text-primary-foreground",
		},
		variant: {
			default: "text-primary-foreground",
			secondary: "text-secondary-foreground",
			destructive: "text-destructive-foreground",
			outline: "text-foreground",
			muted: "text-muted-foreground",
		},
	},
	defaultVariants: {
		size: "md",
		variant: "default",
	},
});

type FlipUnitProps = ViewProps &
	VariantProps<typeof flipUnitVariants> & {
		digit: number | string;
		className?: string;
	};

const flipTiming = {
	duration: 300,
	easing: Easing.bezier(0.23, 1, 0.32, 1),
};

const FlipUnit = memo(function FlipUnit({
	digit,
	size,
	variant,
	className,
	...props
}: FlipUnitProps) {
	const [previousDigit, setPreviousDigit] = useState(digit);
	const topRotation = useSharedValue(0);
	const bottomRotation = useSharedValue(90);

	useEffect(() => {
		if (digit === previousDigit) {
			return;
		}

		topRotation.set(0);
		bottomRotation.set(90);
		topRotation.set(withTiming(-90, flipTiming));
		bottomRotation.set(withDelay(300, withTiming(0, flipTiming)));

		const timer = setTimeout(() => {
			setPreviousDigit(digit);
		}, 600);

		return () => clearTimeout(timer);
	}, [bottomRotation, digit, previousDigit, topRotation]);

	const topFlapStyle = useAnimatedStyle(() => ({
		transform: [{ perspective: 1000 }, { rotateX: `${topRotation.get()}deg` }],
	}));
	const bottomFlapStyle = useAnimatedStyle(() => ({
		transform: [{ perspective: 1000 }, { rotateX: `${bottomRotation.get()}deg` }],
	}));

	return (
		<View
			className={cn(
				"relative overflow-hidden rounded-md",
				flipUnitVariants({ size, variant }),
				className,
			)}
			{...props}
		>
			<View className="absolute inset-x-0 top-0 h-1/2 overflow-hidden rounded-t-md">
				<DigitText digit={digit} position="top" size={size} variant={variant} />
			</View>

			<View className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-md">
				<DigitText
					digit={previousDigit}
					position="bottom"
					size={size}
					variant={variant}
				/>
			</View>

			<Animated.View
				className="absolute inset-x-0 top-0 z-20 h-1/2 overflow-hidden rounded-t-md"
				style={topFlapStyle}
			>
				<DigitText
					digit={previousDigit}
					position="top"
					size={size}
					variant={variant}
				/>
			</Animated.View>

			<Animated.View
				className="absolute inset-x-0 bottom-0 z-10 h-1/2 overflow-hidden rounded-b-md"
				style={bottomFlapStyle}
			>
				<DigitText digit={digit} position="bottom" size={size} variant={variant} />
			</Animated.View>
			<View className="absolute inset-x-0 top-1/2 z-30 h-px -translate-y-1/2 bg-background/50" />
			<View className="absolute inset-x-0 top-1/2 z-30 h-px -translate-y-1/2 bg-background/50" />
		</View>
	);
});

function DigitText({
	digit,
	position,
	size,
	variant,
}: {
	digit: number | string;
	position: "top" | "bottom";
	size?: FlipUnitProps["size"];
	variant?: FlipUnitProps["variant"];
}) {
	return (
		<Text
			className={digitTextVariants({ size, variant })}
			style={{
				height: "200%",
				lineHeight: size === "sm" ? 42 : size === "md" ? 60 : size === "lg" ? 72 : 96,
				top: position === "top" ? 0 : "-100%",
			}}
		>
			{digit}
		</Text>
	);
}

const flipClockVariants = cva("flex-row items-center justify-center", {
	variants: {
		size: {
			sm: "gap-1",
			md: "gap-2",
			lg: "gap-2",
			xl: "gap-3",
		},
		variant: {
			default: "",
			secondary: "",
			destructive: "",
			outline: "",
			muted: "",
		},
	},
	defaultVariants: {
		size: "md",
		variant: "default",
	},
});

interface FlipClockProps
	extends ViewProps,
		VariantProps<typeof flipClockVariants> {
	countdown?: boolean;
	targetDate?: Date;
	showDays?: "auto" | "always" | "never";
	className?: string;
}

interface TimeLeft {
	days: number;
	hours: number;
	minutes: number;
	seconds: number;
}

type FlipClockSize = NonNullable<VariantProps<typeof flipClockVariants>["size"]>;

const EMPTY_TIME: TimeLeft = {
	days: 0,
	hours: 0,
	minutes: 0,
	seconds: 0,
};

function ClockSeparator({ size }: { size?: FlipClockSize }) {
	return (
		<Text
			className={cn(
				"font-mono-semibold text-foreground",
				size === "sm" && "text-4xl",
				size === "md" && "text-5xl",
				size === "lg" && "text-6xl",
				size === "xl" && "text-8xl",
			)}
		>
			:
		</Text>
	);
}

export default function FlipClock({
	countdown = false,
	targetDate,
	size,
	variant,
	showDays = "auto",
	className,
	...props
}: FlipClockProps) {
	const [time, setTime] = useState<TimeLeft>(() => getTime(countdown, targetDate));

	useEffect(() => {
		const timer = setInterval(() => {
			const nextTime = getTime(countdown, targetDate);
			setTime((previousTime) =>
				previousTime.seconds === nextTime.seconds &&
				previousTime.minutes === nextTime.minutes &&
				previousTime.hours === nextTime.hours &&
				previousTime.days === nextTime.days
					? previousTime
					: nextTime,
			);
		}, 250);

		return () => clearInterval(timer);
	}, [countdown, targetDate]);

	const daysString = String(time.days).padStart(3, "0");
	const hoursString = String(time.hours).padStart(2, "0");
	const minutesString = String(time.minutes).padStart(2, "0");
	const secondsString = String(time.seconds).padStart(2, "0");
	const shouldShowDays =
		countdown &&
		(showDays === "always" || (showDays === "auto" && time.days > 0));
	const accessibilityLabel = countdown
		? `${time.days} days, ${time.hours} hours, ${time.minutes} minutes, ${time.seconds} seconds remaining`
		: `${time.hours} hours, ${time.minutes} minutes, ${time.seconds} seconds`;

	return (
		<View
			className={cn(flipClockVariants({ size, variant }), className)}
			accessible
			accessibilityRole="timer"
			accessibilityLabel={accessibilityLabel}
			{...props}
		>
			{shouldShowDays && (
				<>
					{daysString.split("").map((digit, index) => (
						<FlipUnit key={`day-${index}`} digit={digit} size={size} variant={variant} />
					))}
					<ClockSeparator size={size ?? "md"} />
				</>
			)}

			{hoursString.split("").map((digit, index) => (
				<FlipUnit key={`hour-${index}`} digit={digit} size={size} variant={variant} />
			))}
			<ClockSeparator size={size ?? "md"} />
			{minutesString.split("").map((digit, index) => (
				<FlipUnit key={`minute-${index}`} digit={digit} size={size} variant={variant} />
			))}
			<ClockSeparator size={size ?? "md"} />
			{secondsString.split("").map((digit, index) => (
				<FlipUnit key={`second-${index}`} digit={digit} size={size} variant={variant} />
			))}
		</View>
	);
}

function getTime(countdown: boolean, targetDate?: Date): TimeLeft {
	const now = new Date();

	if (!countdown) {
		return {
			days: 0,
			hours: now.getHours(),
			minutes: now.getMinutes(),
			seconds: now.getSeconds(),
		};
	}

	if (!targetDate) {
		return EMPTY_TIME;
	}

	const difference = Math.max(0, targetDate.getTime() - now.getTime());

	return {
		days: Math.floor(difference / (1000 * 60 * 60 * 24)),
		hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
		minutes: Math.floor((difference / (1000 * 60)) % 60),
		seconds: Math.floor((difference / 1000) % 60),
	};
}
