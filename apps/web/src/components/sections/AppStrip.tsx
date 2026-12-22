"use client";

import { useCallback, useRef, useState } from "react";
import {
	AnalyticsScreen,
	HabitsScreen,
	ProfileScreen,
	SCREEN_LABELS,
} from "../product/AppScreens";

const SCREENS = [
	{
		key: "habits",
		name: "Habits",
		caption: "01 HABITS",
		narrowCaption: "01 / 03 · HABITS",
		label: SCREEN_LABELS.habits,
		Component: HabitsScreen,
	},
	{
		key: "analytics",
		name: "Analytics",
		caption: "02 ANALYTICS",
		narrowCaption: "02 / 03 · ANALYTICS",
		label: SCREEN_LABELS.analytics,
		Component: AnalyticsScreen,
	},
	{
		key: "profile",
		name: "Profile",
		caption: "03 PROFILE",
		narrowCaption: "03 / 03 · PROFILE",
		label: SCREEN_LABELS.profile,
		Component: ProfileScreen,
	},
] as const;

export function AppStrip() {
	const trackRef = useRef<HTMLDivElement>(null);
	const [active, setActive] = useState(0);

	const handleScroll = useCallback(() => {
		const track = trackRef.current;
		if (!track || track.clientWidth === 0) return;
		const next = Math.round(track.scrollLeft / track.clientWidth);
		setActive(Math.max(0, Math.min(SCREENS.length - 1, next)));
	}, []);

	const goTo = useCallback((index: number) => {
		const track = trackRef.current;
		if (!track) return;
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		track.scrollTo({
			left: index * track.clientWidth,
			behavior: reduce ? "auto" : "smooth",
		});
		setActive(index);
	}, []);

	return (
		<div className="mt-12 md:mt-16">
			<section
				ref={trackRef}
				className="ml-[calc(50%_-_50vw)] flex w-screen snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden md:ml-0 md:w-auto md:snap-none md:justify-center md:gap-5 md:overflow-visible"
				aria-roledescription="carousel"
				aria-label="MOSAIC app screens"
				onScroll={handleScroll}
			>
				{SCREENS.map(({ key, name, caption, narrowCaption, label, Component }) => (
					<figure
						key={key}
						className="relative min-w-0 flex-[0_0_100vw] snap-start md:flex-none"
					>
						<div
							className="relative w-full overflow-hidden border-y border-line bg-ground md:h-[473px] md:w-[218px] md:border-0 md:outline md:outline-line md:outline-offset-0 xl:h-[584px] xl:w-[270px] 2xl:h-[844px] 2xl:w-[390px]"
							role="img"
							aria-label={label}
						>
							<div className="h-[844px] w-full md:origin-top-left md:scale-[0.558974] md:w-[390px] xl:scale-[0.692308] 2xl:w-full 2xl:scale-100">
								<Component />
							</div>
						</div>
						<figcaption className="mt-3 block px-gutter font-sans text-[10px] leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase md:px-0 md:text-center">
							<span className="hidden md:inline">{caption}</span>
							<span className="md:hidden" aria-hidden="true">
								{narrowCaption}
							</span>
							<span className="sr-only">{name} screen</span>
						</figcaption>
					</figure>
				))}
			</section>

			<fieldset
				className="m-0 mt-4 flex min-w-0 justify-center border-0 p-0 md:hidden"
				aria-label="App screens pagination"
			>
				{SCREENS.map((screen, index) => (
					<button
						key={screen.key}
						type="button"
						className="inline-flex size-11 items-center justify-center"
						aria-label={`Show ${screen.name} screen`}
						aria-current={active === index ? "true" : undefined}
						onClick={() => goTo(index)}
					>
						<span
							className={`block size-2 border transition-[background-color] duration-[120ms] ${
								active === index
									? "border-ink bg-ink"
									: "border-muted bg-transparent"
							}`}
							aria-hidden="true"
						/>
					</button>
				))}
			</fieldset>
		</div>
	);
}
