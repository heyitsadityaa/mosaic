import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import {
	memo,
	useCallback,
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
	type Ref,
} from "react";
import { Text, View, type ViewProps } from "react-native";
import Animated, {
	Easing,
	Extrapolation,
	interpolate,
	useAnimatedStyle,
	useSharedValue,
	withDelay,
	withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

// Keep in sync with the card heights in flipUnitVariants. The line box must
// fill the whole card so the digit's midpoint aligns with the split line.
const flipUnitHeights = {
	sm: 56,
	md: 80,
	lg: 96,
	xl: 128,
	fullscreen: 112,
} as const;

const flipUnitVariants = cva("", {
	variants: {
		size: {
			sm: "w-10 h-14",
			md: "w-14 h-20",
			lg: "w-[68px] h-24",
			xl: "w-[88px] h-32",
			fullscreen: "w-[72px] h-28 rounded-[6px]",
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

const flipUnitSurfaceVariants = cva("", {
	variants: {
		variant: {
			default: "bg-primary",
			secondary: "bg-secondary",
			destructive: "bg-destructive",
			outline: "bg-background",
			muted: "bg-muted",
		},
	},
	defaultVariants: {
		variant: "default",
	},
});

const digitTextVariants = cva("absolute left-0 right-0 text-center font-mono font-semibold", {
	variants: {
		size: {
			sm: "text-3xl text-primary-foreground",
			md: "text-5xl text-primary-foreground",
			lg: "text-6xl text-primary-foreground",
			xl: "text-8xl text-primary-foreground",
			fullscreen: "text-[60px] text-primary-foreground",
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
		shade?: FlipClockShade;
		className?: string;
	};

const flipTiming = {
	top: {
		duration: 300,
		// Accelerate as the top half falls away. Quad rather than cubic keeps
		// the first half of the phase visible instead of back-loading it.
		easing: Easing.in(Easing.quad),
	},
	bottom: {
		duration: 300,
		// Decelerate as the bottom half settles into place.
		easing: Easing.out(Easing.quad),
	},
};

export type FlipClockShade = "primary" | "secondary";

const flipShadeColor = "#808080";

// "primary" keeps the upper half slightly shaded at rest. "secondary" leaves
// both halves at their surface color and shades only while the flaps move.
const upperRestShade = 0.12;
const flipPeakShade = 0.45;

const FlipUnit = memo(function FlipUnit({
	digit,
	size,
	variant,
	shade = "primary",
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
		topRotation.set(withTiming(-90, flipTiming.top));
		bottomRotation.set(
			withDelay(
				flipTiming.top.duration,
				// Commit the digit only once the bottom half has actually
				// landed. A parallel JS timer runs on a different clock and can
				// fire a frame or two early, truncating the tail of the flip.
				withTiming(0, flipTiming.bottom, (finished) => {
					"worklet";
					if (finished) {
						scheduleOnRN(setPreviousDigit, digit);
					}
				}),
			),
		);
	}, [bottomRotation, digit, previousDigit, topRotation]);

	useEffect(() => {
		if (previousDigit !== digit) {
			return;
		}

		// The flip has settled. Every layer renders the same digit now, so
		// returning to the rest position is invisible and the next flip starts
		// from a clean frame instead of the previous flip's end state.
		//
		// Wait a beat before snapping the flaps back. The content commit and
		// these shared-value writes travel through different pipelines, so
		// resetting on the very next frame can briefly reveal the old digit or
		// a still-shaded flap. Two frames later the new digit is on screen and
		// the reset cannot be seen.
		const timer = setTimeout(() => {
			topRotation.set(0);
			bottomRotation.set(90);
		}, 32);

		return () => clearTimeout(timer);
	}, [bottomRotation, digit, previousDigit, topRotation]);

	// Reanimated's `interpolate` expects an increasing input range. The flaps
	// rotate toward zero, so normalize them into 0 → 90 progress values;
	// decreasing multi-point ranges clamp to the wrong endpoint.
	const topFlapStyle = useAnimatedStyle(() => {
		const progress = -topRotation.get();

		return {
			transformOrigin: ["50%", "100%", 0],
			backfaceVisibility: "hidden",
			transform: [
				{ perspective: 600 },
				{ rotateX: `${topRotation.get()}deg` },
				{
					scale: interpolate(
						progress,
						[0, 90],
						[1, 1.03],
						Extrapolation.CLAMP,
					),
				},
			],
		};
	});

	const bottomFlapStyle = useAnimatedStyle(() => {
		const progress = 90 - bottomRotation.get();

		return {
			transformOrigin: ["50%", "0%", 0],
			backfaceVisibility: "hidden",
			transform: [
				{ perspective: 600 },
				{ rotateX: `${bottomRotation.get()}deg` },
				{
					scale: interpolate(
						progress,
						[0, 90],
						[1.03, 1],
						Extrapolation.CLAMP,
					),
				},
			],
		};
	});

	// A neutral gray reads on both black and white card surfaces: it lightens
	// dark `primary` cards and darkens light `secondary`/`muted` cards. The
	// moving half is therefore visible even when it shares the static half's
	// base color.
	//
	// "primary" keeps the upper half slightly shaded at rest, matching the
	// shaded flap that is about to move. "secondary" leaves both halves at
	// their surface color and shades the revealed card with the flap.
	const topSurfaceShadeStyle = useAnimatedStyle(() => {
		if (shade === "primary") {
			return {
				backgroundColor: flipShadeColor,
				opacity: upperRestShade,
			};
		}

		return {
			backgroundColor: flipShadeColor,
			opacity: interpolate(
				-topRotation.get(),
				[0, 45, 90],
				[0, flipPeakShade, 0],
				Extrapolation.CLAMP,
			),
		};
	}, [shade]);

	const topShadeStyle = useAnimatedStyle(() => {
		const base = shade === "primary" ? upperRestShade : 0;

		return {
			backgroundColor: flipShadeColor,
			opacity: interpolate(
				-topRotation.get(),
				// Peak mid-swing, then return to the base shade as the flap
				// goes edge-on, so the settle reset is invisible.
				[0, 45, 90],
				[base, flipPeakShade, base],
				Extrapolation.CLAMP,
			),
		};
	}, [shade]);

	const bottomShadeStyle = useAnimatedStyle(() => ({
		backgroundColor: flipShadeColor,
		opacity: interpolate(
			90 - bottomRotation.get(),
			// Start in shadow as the new half swings out of the seam, then
			// resolve fully to the lower half's surface before it lands.
			[0, 4, 50, 74, 90],
			[0, flipPeakShade, 0.22, 0, 0],
			Extrapolation.CLAMP,
		),
	}));

	// Edge highlights only appear once the flap has started moving, so the
	// card does not get a permanent 1px border at rest.
	const topEdgeStyle = useAnimatedStyle(() => ({
		backgroundColor: "#a3a3a3",
		opacity: interpolate(
			-topRotation.get(),
			// Keep the edge readable through the swing, but clear it before
			// edge-on so the settle reset cannot flash a bright line.
			[0, 8, 60, 90],
			[0, 0.8, 0.8, 0],
			Extrapolation.CLAMP,
		),
	}));

	const bottomEdgeStyle = useAnimatedStyle(() => ({
		backgroundColor: "#a3a3a3",
		opacity: interpolate(
			90 - bottomRotation.get(),
			// The leading edge fades out as the half merges into the card;
			// otherwise it leaves a lit 1px line at rest until the reset.
			[0, 2, 30, 90],
			[0, 0.8, 0.8, 0],
			Extrapolation.CLAMP,
		),
	}));

	const isFullscreen = size === "fullscreen";
	const topRounding = isFullscreen ? "rounded-t-[6px]" : "rounded-t-md";
	const bottomRounding = isFullscreen ? "rounded-b-[6px]" : "rounded-b-md";

	return (
		<View
			className={cn(
				"relative overflow-hidden rounded-md",
				flipUnitVariants({ size, variant }),
				className,
			)}
			{...props}
		>
			<View
				className={cn(
					"absolute inset-x-0 top-0 h-1/2 overflow-hidden",
					topRounding,
					flipUnitSurfaceVariants({ variant }),
				)}
			>
				<DigitText digit={digit} position="top" size={size} variant={variant} />
				<Animated.View
					pointerEvents="none"
					className="absolute inset-0"
					style={topSurfaceShadeStyle}
				/>
			</View>

			<View
				className={cn(
					"absolute inset-x-0 bottom-0 h-1/2 overflow-hidden",
					bottomRounding,
					flipUnitSurfaceVariants({ variant }),
				)}
			>
				<DigitText
					digit={previousDigit}
					position="bottom"
					size={size}
					variant={variant}
				/>
			</View>

			<Animated.View
				className={cn(
					"absolute inset-x-0 top-0 z-20 h-1/2 overflow-hidden",
					topRounding,
					flipUnitSurfaceVariants({ variant }),
				)}
				style={topFlapStyle}
			>
				<DigitText
					digit={previousDigit}
					position="top"
					size={size}
					variant={variant}
				/>
				<Animated.View
					pointerEvents="none"
					className="absolute inset-0"
					style={topShadeStyle}
				/>
				<Animated.View
					pointerEvents="none"
					className="absolute inset-x-0 top-0 h-px"
					style={topEdgeStyle}
				/>
			</Animated.View>

			<Animated.View
				className={cn(
					"absolute inset-x-0 bottom-0 z-10 h-1/2 overflow-hidden rounded-b-md",
					flipUnitSurfaceVariants({ variant }),
				)}
				style={bottomFlapStyle}
			>
				<DigitText digit={digit} position="bottom" size={size} variant={variant} />
				<Animated.View
					pointerEvents="none"
					className="absolute inset-0"
					style={bottomShadeStyle}
				/>
				<Animated.View
					pointerEvents="none"
					className="absolute inset-x-0 bottom-0 h-px"
					style={bottomEdgeStyle}
				/>
			</Animated.View>
			<View
				className={cn(
					"absolute inset-x-0 top-1/2 z-30 -translate-y-1/2",
					isFullscreen
						? "h-0.5 bg-background/30 dark:bg-background/25"
						: "h-px bg-background/50",
				)}
			/>
			<View
				className={cn(
					"absolute inset-x-0 top-1/2 z-30 -translate-y-1/2",
					isFullscreen
						? "h-0.5 bg-background/30 dark:bg-background/25"
						: "h-px bg-background/50",
				)}
			/>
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
	const resolvedSize = size ?? "md";
	const isFullscreen = resolvedSize === "fullscreen";

	return (
		<Text
			className={digitTextVariants({ size, variant })}
			style={{
				height: "200%",
				// Match the full card height so the line box, and therefore the
				// digit, is vertically centered on iOS, Android, and web.
				lineHeight: flipUnitHeights[resolvedSize],
				top: position === "top" ? 0 : "-100%",
				includeFontPadding: false,
				textAlignVertical: "center",
				// The fullscreen board uses a heavier, tighter digit than the
				// portrait clock.
				fontWeight: isFullscreen ? "800" : undefined,
				letterSpacing: isFullscreen ? -1.2 : undefined,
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
			fullscreen: "gap-2",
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

// Fullscreen tightens the two cells of an hour/minute/second pair to 5px while
// the groups stay 8px away from the colon block.
const flipClockPairVariants = cva("flex-row items-center", {
	variants: {
		size: {
			sm: "gap-1",
			md: "gap-2",
			lg: "gap-2",
			xl: "gap-3",
			fullscreen: "gap-[5px]",
		},
	},
	defaultVariants: {
		size: "md",
	},
});

export interface FlipClockHandle {
	start: () => void;
	pause: () => void;
	toggle: () => void;
	reset: () => void;
	getElapsedMs: () => number;
}

interface FlipClockProps
	extends ViewProps,
		VariantProps<typeof flipClockVariants> {
	countdown?: boolean;
	/** Runs as an elapsed-time stopwatch instead of a clock or countdown. */
	stopwatch?: boolean;
	/**
	 * Controlled stopwatch elapsed time. When provided, the clock no longer
	 * owns timestamps or a timer; the caller drives the display.
	 */
	elapsedMs?: number;
	/** Controlled stopwatch running state. */
	isRunning?: boolean;
	/** Surface shading treatment for the flipping halves. */
	shade?: FlipClockShade;
	targetDate?: Date;
	showDays?: "auto" | "always" | "never";
	/** Called whenever the stopwatch starts, pauses, or resets. */
	onRunningChange?: (isRunning: boolean) => void;
	/** Called when the stopwatch pauses, with the total elapsed time. */
	onPause?: (elapsedMs: number) => void;
	/** Controlled-mode request callbacks. */
	onStart?: () => void;
	onToggle?: () => void;
	onReset?: () => void;
	ref?: Ref<FlipClockHandle>;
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
	if (size === "fullscreen") {
		return (
			<View className="w-4 items-center justify-center gap-5">
				<View className="h-[7px] w-[7px] rounded-full bg-foreground" />
				<View className="h-[7px] w-[7px] rounded-full bg-foreground" />
			</View>
		);
	}

	return (
		<Text
			className={cn(
				"font-mono font-semibold text-foreground",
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

function FlipClockPair({
	digits,
	keyPrefix,
	size,
	variant,
	shade,
}: {
	digits: string;
	keyPrefix: string;
	size?: FlipUnitProps["size"];
	variant?: FlipUnitProps["variant"];
	shade?: FlipClockShade;
}) {
	return (
		<View className={flipClockPairVariants({ size })}>
			{digits.split("").map((digit, index) => (
				<FlipUnit
					key={`${keyPrefix}-${index}`}
					digit={digit}
					size={size}
					variant={variant}
					shade={shade}
				/>
			))}
		</View>
	);
}

export default function FlipClock({
	countdown = false,
	stopwatch = false,
	elapsedMs,
	isRunning,
	shade = "primary",
	targetDate,
	size,
	variant,
	showDays = "auto",
	onRunningChange,
	onPause,
	onStart,
	onToggle,
	onReset,
	ref,
	className,
	...props
}: FlipClockProps) {
	const isControlledStopwatch = stopwatch && elapsedMs !== undefined;
	const startedAtRef = useRef<number | null>(null);
	const accumulatedRef = useRef(0);
	const runningRef = useRef(false);
	const [internalIsRunning, setInternalIsRunning] = useState(false);
	const [time, setTime] = useState<TimeLeft>(() =>
		stopwatch ? EMPTY_TIME : getTime(countdown, targetDate),
	);

	const getElapsedMs = useCallback(() => {
		if (isControlledStopwatch) {
			return elapsedMs ?? 0;
		}

		const runningSegment =
			runningRef.current && startedAtRef.current !== null
				? Date.now() - startedAtRef.current
				: 0;

		return accumulatedRef.current + runningSegment;
	}, [elapsedMs, isControlledStopwatch]);

	const updateDisplay = useCallback(() => {
		const nextTime = splitDuration(getElapsedMs());
		setTime((previousTime) =>
			isSameTime(previousTime, nextTime) ? previousTime : nextTime,
		);
	}, [getElapsedMs]);

	const setRunning = useCallback(
		(nextRunning: boolean) => {
			runningRef.current = nextRunning;
			setInternalIsRunning(nextRunning);
			onRunningChange?.(nextRunning);
		},
		[onRunningChange],
	);

	const start = useCallback(() => {
		if (isControlledStopwatch) {
			onStart?.();
			return;
		}

		if (runningRef.current) {
			return;
		}

		startedAtRef.current = Date.now();
		setRunning(true);
	}, [isControlledStopwatch, onStart, setRunning]);

	const pause = useCallback(() => {
		if (isControlledStopwatch) {
			onPause?.(elapsedMs ?? 0);
			return;
		}

		if (!runningRef.current) {
			return;
		}

		if (startedAtRef.current !== null) {
			accumulatedRef.current += Date.now() - startedAtRef.current;
		}

		startedAtRef.current = null;
		setRunning(false);
		updateDisplay();
		onPause?.(accumulatedRef.current);
	}, [
		elapsedMs,
		isControlledStopwatch,
		onPause,
		setRunning,
		updateDisplay,
	]);

	const toggle = useCallback(() => {
		if (isControlledStopwatch) {
			if (onToggle) {
				onToggle();
			} else if (isRunning) {
				pause();
			} else {
				start();
			}
			return;
		}

		if (runningRef.current) {
			pause();
		} else {
			start();
		}
	}, [isControlledStopwatch, isRunning, onToggle, pause, start]);

	const reset = useCallback(() => {
		if (isControlledStopwatch) {
			onReset?.();
			return;
		}

		accumulatedRef.current = 0;
		startedAtRef.current = null;

		if (runningRef.current) {
			setRunning(false);
		}

		setTime(EMPTY_TIME);
	}, [isControlledStopwatch, onReset, setRunning]);

	useImperativeHandle(
		ref,
		() => ({ start, pause, toggle, reset, getElapsedMs }),
		[getElapsedMs, pause, reset, start, toggle],
	);

	useEffect(() => {
		if (stopwatch) {
			return;
		}

		const timer = setInterval(() => {
			const nextTime = getTime(countdown, targetDate);
			setTime((previousTime) =>
				isSameTime(previousTime, nextTime) ? previousTime : nextTime,
			);
		}, 250);

		return () => clearInterval(timer);
	}, [countdown, stopwatch, targetDate]);

	useEffect(() => {
		if (
			!stopwatch ||
			isControlledStopwatch ||
			!internalIsRunning
		) {
			return;
		}

		const timer = setInterval(updateDisplay, 250);

		return () => clearInterval(timer);
	}, [internalIsRunning, isControlledStopwatch, stopwatch, updateDisplay]);

	const displayedTime = isControlledStopwatch
		? splitDuration(elapsedMs ?? 0)
		: time;
	const daysString = String(displayedTime.days).padStart(3, "0");
	const hoursString = String(displayedTime.hours).padStart(2, "0");
	const minutesString = String(displayedTime.minutes).padStart(2, "0");
	const secondsString = String(displayedTime.seconds).padStart(2, "0");
	const shouldShowDays =
		!stopwatch &&
		countdown &&
		(showDays === "always" ||
			(showDays === "auto" && displayedTime.days > 0));
	const accessibilityLabel = stopwatch
		? `${displayedTime.hours} hours, ${displayedTime.minutes} minutes, ${displayedTime.seconds} seconds elapsed`
		: countdown
			? `${displayedTime.days} days, ${displayedTime.hours} hours, ${displayedTime.minutes} minutes, ${displayedTime.seconds} seconds remaining`
			: `${displayedTime.hours} hours, ${displayedTime.minutes} minutes, ${displayedTime.seconds} seconds`;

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
						<FlipUnit key={`day-${index}`} digit={digit} size={size} variant={variant} shade={shade} />
					))}
					<ClockSeparator size={size ?? "md"} />
				</>
			)}

			<FlipClockPair
				digits={hoursString}
				keyPrefix="hour"
				size={size}
				variant={variant}
				shade={shade}
			/>
			<ClockSeparator size={size ?? "md"} />
			<FlipClockPair
				digits={minutesString}
				keyPrefix="minute"
				size={size}
				variant={variant}
				shade={shade}
			/>
			<ClockSeparator size={size ?? "md"} />
			<FlipClockPair
				digits={secondsString}
				keyPrefix="second"
				size={size}
				variant={variant}
				shade={shade}
			/>
		</View>
	);
}

function isSameTime(a: TimeLeft, b: TimeLeft) {
	return (
		a.days === b.days &&
		a.hours === b.hours &&
		a.minutes === b.minutes &&
		a.seconds === b.seconds
	);
}

function splitDuration(durationMs: number): TimeLeft {
	const totalSeconds = Math.floor(Math.max(0, durationMs) / 1000);

	return {
		days: 0,
		hours: Math.floor(totalSeconds / (60 * 60)),
		minutes: Math.floor((totalSeconds % (60 * 60)) / 60),
		seconds: totalSeconds % 60,
	};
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
