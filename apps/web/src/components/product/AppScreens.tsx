import type { ReactNode } from "react";
import { HABIT_SAMPLES, SAMPLE_DATE_LABEL } from "@/lib/heatmap";
import {
	ChevronDownIcon,
	ExpandIcon,
	PlusIcon,
} from "../ui/Icons";
import { AppHabitCard } from "./HabitCards";

/* ------------------------------------------------------------------ */
/* Shared chrome                                                       */
/* ------------------------------------------------------------------ */

const SCREEN =
	"relative flex h-[844px] w-full flex-col overflow-hidden bg-ground font-sans text-[15px] leading-[22px] font-normal tracking-normal text-ink normal-case";

function StatusBar() {
	return (
		<div
			className="flex h-11 flex-none items-start justify-between px-6 pt-3"
			aria-hidden="true"
		>
			<span className="text-[15px] leading-[1.15] font-semibold tracking-[-0.01em]">
				9:41
			</span>
			<span className="inline-flex items-center gap-[5px] pt-px">
				<svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
					<rect x="0" y="7" width="3" height="4" />
					<rect x="4.5" y="5" width="3" height="6" />
					<rect x="9" y="2.5" width="3" height="8.5" />
					<rect x="13.5" y="0" width="3" height="11" />
				</svg>
				<svg
					width="16"
					height="11"
					viewBox="0 0 16 11"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.6"
					strokeLinecap="round"
				>
					<path d="M1 3.6A10.2 10.2 0 0 1 15 3.6" />
					<path d="M3.6 6.3a6.4 6.4 0 0 1 8.8 0" />
					<path d="M6.1 8.8a2.8 2.8 0 0 1 3.8 0" />
					<circle cx="8" cy="10.4" r="0.8" fill="currentColor" stroke="none" />
				</svg>
				<svg width="25" height="12" viewBox="0 0 25 12" fill="none">
					<rect
						x="0.75"
						y="0.75"
						width="20.5"
						height="10.5"
						rx="2.5"
						stroke="currentColor"
						strokeWidth="1.2"
						opacity="0.45"
					/>
					<rect
						x="2.5"
						y="2.5"
						width="17"
						height="7"
						rx="1.2"
						fill="currentColor"
					/>
					<path
						d="M22.6 4.2v3.6c.8-.25 1.4-.95 1.4-1.8s-.6-1.55-1.4-1.8Z"
						fill="currentColor"
						opacity="0.45"
					/>
				</svg>
			</span>
		</div>
	);
}

function HomeIndicator() {
	return (
		<div className="flex justify-center pt-2.5 pb-2" aria-hidden="true">
			<span className="block h-[5px] w-[140px] rounded-full bg-ink" />
		</div>
	);
}

const TABS = ["HABITS", "ANALYTICS", "PROFILE"] as const;
type Tab = (typeof TABS)[number];

function TabBar({ active }: { active: Tab }) {
	return (
		<div
			className="flex gap-2 border-t border-line px-6 pt-3.5"
			aria-hidden="true"
		>
			{TABS.map((tab) => {
				const isActive = tab === active;
				return (
					<span
						key={tab}
						className={`inline-flex flex-1 items-center justify-center gap-[7px] text-[11px] leading-[1.3] tracking-[0.1em] whitespace-nowrap uppercase ${
							isActive ? "font-bold text-ink" : "font-medium text-muted"
						}`}
					>
						<span
							className={`block size-2 flex-none ${
								isActive ? "bg-ink" : "border border-muted"
							}`}
						/>
						{tab}
					</span>
				);
			})}
		</div>
	);
}

function AvatarSmall() {
	return (
		<span
			className="inline-flex size-[30px] flex-none items-center justify-center rounded-full bg-ink text-[11px] leading-none font-bold tracking-[0.04em] text-ground"
			aria-hidden="true"
		>
			AS
		</span>
	);
}

function PipCard() {
	return (
		<div
			className="absolute right-5 bottom-[92px] z-[2] h-[76px] w-[168px] rounded-xl border border-line bg-surface p-3 dark:bg-ground os-dark:bg-ground"
			aria-hidden="true"
		>
			<div className="flex items-center justify-between gap-2">
				<span className="inline-flex items-center gap-1.5 text-[10px] leading-[1.3] font-semibold tracking-[0.1em] text-muted uppercase whitespace-nowrap">
					<span className="block size-1.5 flex-none bg-ink" />
					DEEP WORK
				</span>
				<ExpandIcon size={12} className="flex-none text-muted" />
			</div>
			<div className="mt-1.5 font-mono text-[20px] leading-none font-extrabold tracking-[-0.02em] tabular-nums">
				00:42:18
			</div>
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* Screens                                                             */
/* ------------------------------------------------------------------ */

export function HabitsScreen({ withPip = false }: { withPip?: boolean }) {
	return (
		<div className={SCREEN} aria-hidden="true">
			<StatusBar />

			<div className="flex flex-none items-center justify-between gap-3 px-6 pt-3.5">
				<span className="text-[11px] leading-[1.3] font-semibold tracking-[0.1em] text-muted uppercase">
					{SAMPLE_DATE_LABEL}
				</span>
				<AvatarSmall />
			</div>

			<div className="flex flex-none items-end justify-between gap-3 px-6 pt-6">
				<span className="text-[30px] leading-9 font-bold tracking-[-0.02em] normal-case">
					HABITS
				</span>
				<span className="inline-flex size-10 flex-none items-center justify-center border border-ink">
					<PlusIcon size={18} />
				</span>
			</div>
			<div className="flex-none px-6 pt-2 text-[11px] leading-[1.3] font-semibold tracking-[0.1em] text-muted uppercase">
				3 HABITS
			</div>

			<div className="flex flex-none flex-col gap-3 px-6 pt-5">
				{HABIT_SAMPLES.map((sample) => (
					<AppHabitCard key={sample.name} sample={sample} />
				))}
			</div>

			{withPip ? <PipCard /> : null}

			<div className="mt-auto flex-none">
				<TabBar active="HABITS" />
				<HomeIndicator />
			</div>
		</div>
	);
}

export function AnalyticsScreen() {
	return (
		<div className={SCREEN} aria-hidden="true">
			<StatusBar />

			<div className="flex flex-none items-center justify-between gap-3 px-6 pt-3.5">
				<span className="text-[30px] leading-9 font-bold tracking-[-0.02em] normal-case">
					ANALYTICS
				</span>
				<AvatarSmall />
			</div>

			<div className="mx-6 mt-5 flex h-[52px] flex-none items-center justify-between gap-3 border-b border-line">
				<span className="flex min-w-0 items-baseline gap-3">
					<span className="text-[10px] leading-[1.3] font-semibold tracking-[0.1em] text-muted uppercase">
						HABIT
					</span>
					<span className="text-[15px] leading-[22px] font-semibold tracking-[-0.01em]">
						Deep Work
					</span>
				</span>
				<ChevronDownIcon size={14} className="flex-none text-muted" />
			</div>

			<div className="mx-6 mt-4 grid h-9 flex-none grid-cols-3 border border-ink">
				<span className="inline-flex items-center justify-center border-r border-ink text-[10px] leading-none font-semibold tracking-[0.1em] text-muted uppercase last:border-r-0">
					YEAR
				</span>
				<span className="inline-flex items-center justify-center border-r border-ink bg-ink text-[10px] leading-none font-bold tracking-[0.1em] text-ground uppercase last:border-r-0">
					MONTH
				</span>
				<span className="inline-flex items-center justify-center border-r border-ink text-[10px] leading-none font-semibold tracking-[0.1em] text-muted uppercase last:border-r-0">
					WEEK
				</span>
			</div>

			<div className="mx-6 mt-7 flex-none">
				<div className="text-[11px] leading-[1.3] font-semibold tracking-[0.1em] text-muted uppercase">
					TOTAL FOCUS
				</div>
				<div className="mt-2 font-mono text-[48px] leading-none font-extrabold tracking-[-0.04em] tabular-nums">
					06:12:00
				</div>
			</div>

			<div className="mx-6 mt-7 grid flex-none grid-cols-2 gap-4 border-t border-line py-4">
				<div>
					<div className="text-[10px] leading-[1.3] font-semibold tracking-[0.1em] text-muted uppercase">
						STREAK
					</div>
					<div className="mt-2 text-[24px] leading-[1.1] font-bold tracking-[-0.01em]">
						12d
					</div>
				</div>
				<div>
					<div className="text-[10px] leading-[1.3] font-semibold tracking-[0.1em] text-muted uppercase">
						AVG / DAY
					</div>
					<div className="mt-2 font-mono text-[20px] leading-[1.2] font-extrabold tracking-[-0.02em] tabular-nums">
						00:12:00
					</div>
				</div>
			</div>

			<p className="mx-6 mt-6 max-w-[300px] flex-none text-[12px] leading-[18px] text-muted">
				Stats are per habit. All-time totals and cross-habit rollups are not
				available in Phase 1.
			</p>

			<div className="mt-auto flex-none">
				<TabBar active="ANALYTICS" />
				<HomeIndicator />
			</div>
		</div>
	);
}

const SEGMENT_ITEM =
	"inline-flex items-center justify-center text-[10px] leading-none font-bold tracking-[0.06em] uppercase";

function AppearanceControl() {
	return (
		<>
			<span className="grid h-8 w-[166px] flex-none grid-cols-3 border border-ink dark:hidden os-dark:hidden">
				<span className={`${SEGMENT_ITEM} bg-ink text-ground`}>LIGHT</span>
				<span className={`${SEGMENT_ITEM} text-muted`}>DARK</span>
				<span className={`${SEGMENT_ITEM} text-muted`}>SYSTEM</span>
			</span>
			<span className="hidden h-8 w-[166px] flex-none grid-cols-3 border border-ink dark:grid os-dark:grid">
				<span className={`${SEGMENT_ITEM} text-muted`}>LIGHT</span>
				<span className={`${SEGMENT_ITEM} bg-ink text-ground`}>DARK</span>
				<span className={`${SEGMENT_ITEM} text-muted`}>SYSTEM</span>
			</span>
		</>
	);
}

export function ProfileScreen() {
	return (
		<div className={SCREEN} aria-hidden="true">
			<StatusBar />

			<div className="mt-2 flex-none p-6">
				<span className="inline-flex rounded-full bg-[linear-gradient(135deg,#84cc16,#0ea5e9)] p-[3px]">
					<span className="inline-flex size-[72px] items-center justify-center rounded-full bg-ink text-[24px] leading-none font-bold tracking-[0.02em] text-ground">
						AS
					</span>
				</span>
				<div className="mt-4 text-[24px] leading-[30px] font-bold tracking-[-0.02em]">
					Aditya Sharma
				</div>
				<div className="mt-1 text-[15px] leading-[22px] text-muted">
					aditya.sharma@gmail.com
				</div>
			</div>

			<div className="mx-6 mt-6 flex-none border-t border-line">
				<div className="flex items-center justify-between gap-4 border-b border-line py-3.5 last:border-b-0">
					<span className="text-[15px] leading-[22px] font-normal whitespace-nowrap text-muted">
						PROVIDER
					</span>
					<span className="text-[15px] leading-[22px] font-semibold whitespace-nowrap">
						Google
					</span>
				</div>
				<div className="flex items-center justify-between gap-4 border-b border-line py-3.5 last:border-b-0">
					<span className="text-[15px] leading-[22px] font-normal whitespace-nowrap text-muted">
						TIMEZONE
					</span>
					<span className="text-[15px] leading-[22px] font-semibold whitespace-nowrap">
						Asia/Kolkata
					</span>
				</div>
				<div className="flex items-center justify-between gap-4 border-b border-line py-3.5 last:border-b-0">
					<span className="text-[15px] leading-[22px] font-normal whitespace-nowrap text-muted">
						WEEK STARTS
					</span>
					<span className="text-[15px] leading-[22px] font-semibold whitespace-nowrap">
						Monday
					</span>
				</div>
				<div className="flex items-center justify-between gap-4 border-b border-line py-3.5 last:border-b-0">
					<span className="text-[15px] leading-[22px] font-normal whitespace-nowrap text-muted">
						APPEARANCE
					</span>
					<AppearanceControl />
				</div>
				<div className="flex items-center justify-between gap-4 border-b border-line py-3.5 last:border-b-0">
					<span className="text-[15px] leading-[22px] font-normal whitespace-nowrap text-muted">
						HABITS
					</span>
					<span className="text-[15px] leading-[22px] font-semibold whitespace-nowrap">
						3
					</span>
				</div>
			</div>

			<p className="mx-6 mt-3 max-w-[300px] flex-none text-[12px] leading-[18px] text-muted">
				Appearance is editable. Timezone changes and more providers come later.
			</p>

			<div className="mx-6 mt-8 flex h-[52px] flex-none items-center justify-center border border-ink text-[16px] leading-none font-semibold">
				Sign out
			</div>

			<div className="mt-auto flex-none">
				<TabBar active="PROFILE" />
				<HomeIndicator />
			</div>
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* Frame                                                               */
/* ------------------------------------------------------------------ */

type ScreenFrameProps = {
	/** Accessible description of the screen (mockups are exposed as one image). */
	label: string;
	className?: string;
	children: ReactNode;
};

export function ScreenFrame({ label, className, children }: ScreenFrameProps) {
	return (
		<div
			className={[
				"relative w-full overflow-hidden rounded-none border-0 bg-ground [outline:1px_solid_var(--line)] [outline-offset:0px] max-md:border-y max-md:border-line max-md:[outline:none]",
				className,
			]
				.filter(Boolean)
				.join(" ")}
			role="img"
			aria-label={label}
		>
			{children}
		</div>
	);
}

export const SCREEN_LABELS = {
	timerMinimized:
		"MOSAIC app, Habits screen. Three habit cards — Deep Work, 12 day streak, 2 hours 30 minutes 55 seconds today; Reading, 4 day streak, 30 minutes today; Gym, no sessions today — each with a 17-week heatmap. A minimized Deep Work focus timer showing 00:42:18 floats above the tab bar.",
	habits:
		"MOSAIC app, Habits screen. Three habit cards — Deep Work, Reading and Gym — each with a streak, today's focus total, a 17-week heatmap and a play control. The Habits tab is active.",
	analytics:
		"MOSAIC app, Analytics screen for the Deep Work habit, month period. Total focus 06:12:00, streak 12 days, average 00:12:00 per day. The Analytics tab is active.",
	profile:
		"MOSAIC app, Profile screen for Aditya Sharma. Provider Google, timezone Asia/Kolkata, week starts Monday, appearance control set to the current theme, 3 habits, and a sign out button. The Profile tab is active.",
} as const;
