"use client";

import {
	type ReactNode,
	type RefObject,
	useEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";

const START_SECONDS = 42 * 60;
/** 00:42:00 through 00:43:00 inclusive, then loop back to 00:42:00. */
const LOOP_TICKS = 61;
const TICK_MS = 1000;
/** The linked 8StarLabs flip animation runs 0.6s; state settles just before it ends. */
const FLIP_SETTLE_MS = 550;

const GROUPS = [
	{ id: "hours", digits: [0, 1] },
	{ id: "minutes", digits: [2, 3] },
	{ id: "seconds", digits: [4, 5] },
] as const;

const CLOCK_VARS =
	"[--cell-w:46px] [--cell-h:72px] [--cell-radius:4px] [--digit-size:38px] [--seam:1.5px] [--pair-gap:4px] [--colon-w:10px] [--dot:5px] [--dot-gap:14px] [--colon-ml:2px] [--colon-mr:6px] md:[--cell-w:72px] md:[--cell-h:112px] md:[--cell-radius:6px] md:[--digit-size:60px] md:[--seam:2px] md:[--pair-gap:5px] md:[--colon-w:14px] md:[--dot:7px] md:[--dot-gap:20px] md:[--colon-ml:3px] md:[--colon-mr:8px]";

const DIGIT_TEXT =
	"font-mono text-[length:var(--digit-size)] leading-none font-extrabold tracking-[-0.03em] tabular-nums";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onStoreChange: () => void) {
	const query = window.matchMedia(REDUCED_MOTION_QUERY);
	query.addEventListener("change", onStoreChange);
	return () => query.removeEventListener("change", onStoreChange);
}

function getReducedMotion() {
	return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServer(): boolean {
	return false;
}

function usePrefersReducedMotion(): boolean {
	return useSyncExternalStore(
		subscribeReducedMotion,
		getReducedMotion,
		getReducedMotionServer,
	);
}

function useInView(
	ref: RefObject<HTMLDivElement | null>,
	threshold: number,
): boolean {
	const [inView, setInView] = useState(false);

	useEffect(() => {
		const node = ref.current;
		if (!node) return;
		if (typeof IntersectionObserver === "undefined") {
			setInView(true);
			return;
		}
		const observer = new IntersectionObserver(
			([entry]) => setInView(entry.isIntersecting),
			{ threshold },
		);
		observer.observe(node);
		return () => observer.disconnect();
	}, [ref, threshold]);

	return inView;
}

function formatClock(tick: number): string {
	const total = START_SECONDS + tick;
	const hours = Math.floor(total / 3600);
	const minutes = Math.floor((total % 3600) / 60);
	const seconds = total % 60;
	return [hours, minutes, seconds]
		.map((part) => String(part).padStart(2, "0"))
		.join("");
}

type DigitSpanProps = {
	children: ReactNode;
	position: "top" | "bottom";
};

/**
 * A full-height digit clipped by a half-height card. Matches the 8StarLabs
 * flip-clock structure so the two halves share one centered glyph box.
 */
function DigitSpan({ children, position }: DigitSpanProps) {
	return (
		<span
			className="absolute inset-x-0 flex h-[200%] w-full items-center justify-center"
			style={{ top: position === "top" ? "0%" : "-100%" }}
		>
			<span className={DIGIT_TEXT}>{children}</span>
		</span>
	);
}

type FlipUnitProps = {
	digit: string;
	reduceMotion: boolean;
};

/**
 * One split-flap cell, adapted from the 8StarLabs Flip Clock
 * (ui.8starlabs.com/docs/components/flip-clock) and themed for MOSAIC.
 * The old top flap falls, then the new bottom flap lands, driven by the
 * `flip-top-anim` / `flip-bottom-anim` CSS keyframes in globals.css.
 */
function FlipUnit({ digit, reduceMotion }: FlipUnitProps) {
	const [prevDigit, setPrevDigit] = useState(digit);
	const [flipping, setFlipping] = useState(false);

	useEffect(() => {
		if (reduceMotion) {
			setFlipping(false);
			setPrevDigit(digit);
			return;
		}
		if (digit === prevDigit) return;
		setFlipping(true);
		const timer = window.setTimeout(() => {
			setFlipping(false);
			setPrevDigit(digit);
		}, FLIP_SETTLE_MS);
		return () => window.clearTimeout(timer);
	}, [digit, prevDigit, reduceMotion]);

	const oldDigit = reduceMotion ? digit : prevDigit;
	const isFlipping = !reduceMotion && flipping;

	return (
		<div className="perspective-[1000px] subpixel-antialiased relative h-[var(--cell-h)] w-[var(--cell-w)] flex-none overflow-hidden rounded-[var(--cell-radius)] bg-white text-black">
			{/* New top half waits behind the falling flap. */}
			<div className="absolute inset-x-0 top-0 h-1/2 overflow-hidden rounded-t-[var(--cell-radius)] bg-inherit text-inherit">
				<DigitSpan position="top">{digit}</DigitSpan>
			</div>

			{/* Old bottom half stays while the new bottom flap lands. */}
			<div className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-[var(--cell-radius)] bg-inherit text-inherit">
				<DigitSpan position="bottom">{oldDigit}</DigitSpan>
			</div>

			{/* Old top flap falls from 0deg to -90deg. */}
			<div
				className={`absolute inset-x-0 top-0 z-20 h-1/2 origin-bottom overflow-hidden rounded-t-[var(--cell-radius)] bg-inherit text-inherit backface-hidden ${
					isFlipping ? "animate-flip-top" : ""
				}`}
			>
				<DigitSpan position="top">{oldDigit}</DigitSpan>
			</div>

			{/* New bottom flap lands from 90deg to 0deg in the second phase. */}
			<div
				className={`absolute inset-x-0 bottom-0 z-10 h-1/2 origin-top overflow-hidden rounded-b-[var(--cell-radius)] bg-inherit text-inherit [transform:rotateX(90deg)] backface-hidden ${
					isFlipping ? "animate-flip-bottom" : ""
				}`}
			>
				<DigitSpan position="bottom">{digit}</DigitSpan>
			</div>

			<span className="pointer-events-none absolute top-1/2 right-0 left-0 z-30 h-[var(--seam)] -translate-y-1/2 bg-[#00000040]" />
		</div>
	);
}

/**
 * Flip clock for the Timer band (DESIGN-WEB.md §5.7).
 * Big (72×112) from tablet up, compact (46×72) on mobile.
 * Always the dark-band variant: chalk cells, ink digits.
 *
 * The mockup loops 00:42:00 → 00:43:00, pausing while off screen. Only changed
 * digits run the two-phase rotateX flip; reduced motion swaps instantly.
 */
export function FlipClock() {
	const rootRef = useRef<HTMLDivElement>(null);
	const inView = useInView(rootRef, 0.2);
	const reduceMotion = usePrefersReducedMotion();
	const [tick, setTick] = useState(0);

	useEffect(() => {
		if (!inView) return;
		const id = window.setInterval(() => {
			setTick((current) => (current + 1) % LOOP_TICKS);
		}, TICK_MS);
		return () => window.clearInterval(id);
	}, [inView]);

	const digits = formatClock(tick);
	const hours = digits.slice(0, 2);
	const minutes = digits.slice(2, 4);
	const seconds = digits.slice(4, 6);

	return (
		<div
			ref={rootRef}
			className={`flex items-center justify-center ${CLOCK_VARS}`}
			role="img"
			aria-label={`Focus session timer at ${hours} hours, ${minutes} minutes, ${seconds} seconds`}
		>
			{GROUPS.map((group, groupIndex) => (
				<div
					key={group.id}
					className="flex items-center gap-[var(--pair-gap)]"
					aria-hidden="true"
				>
					{group.digits.map((digitIndex) => (
						<FlipUnit
							key={digitIndex}
							digit={digits[digitIndex]}
							reduceMotion={reduceMotion}
						/>
					))}
					{groupIndex < GROUPS.length - 1 ? (
						<span className="ml-[var(--colon-ml)] mr-[var(--colon-mr)] flex w-[var(--colon-w)] flex-none flex-col items-center justify-center gap-[var(--dot-gap)]">
							<span className="block h-[var(--dot)] w-[var(--dot)] rounded-[1px] bg-white" />
							<span className="block h-[var(--dot)] w-[var(--dot)] rounded-[1px] bg-white" />
						</span>
					) : null}
				</div>
			))}
		</div>
	);
}
