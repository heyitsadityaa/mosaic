import type { HabitSample } from "@/lib/heatmap";
import { MiniHeatmap } from "./Heatmaps";
import { OverflowIcon, PlayIcon } from "../ui/Icons";

/** Landing-page habit card (DESIGN-WEB.md §5.4). Illustrative, not interactive. */
export function WebHabitCard({ sample }: { sample: HabitSample }) {
	return (
		<div
			className="flex min-h-[196px] flex-col rounded-xl border border-transparent bg-surface p-5 dark:border-line os-dark:border-line"
			role="img"
			aria-label={`${sample.name} habit card. ${sample.streakLabel.toLowerCase()}, ${sample.todayTotal} logged today, with a 17-week heatmap.`}
		>
			<div className="flex items-start justify-between gap-3">
				<span className="overflow-hidden text-[20px] leading-7 font-semibold tracking-[-0.01em] text-ellipsis whitespace-nowrap">
					{sample.name}
				</span>
				<OverflowIcon size={18} className="mt-[5px] flex-none text-ink" />
			</div>
			<div className="mt-1.5 flex items-baseline justify-between gap-3">
				<span className="font-sans text-[10px] leading-[1.3] font-bold tracking-[0.1em] text-muted uppercase">
					{sample.streakLabel}
				</span>
				<span className="font-mono text-[15px] leading-[1.2] font-bold tracking-[-0.01em] tabular-nums">
					{sample.todayTotal}
				</span>
			</div>
			<div className="mt-auto flex items-end justify-between gap-4 pt-2">
				<MiniHeatmap sample={sample} />
				<span className="inline-flex size-10 flex-none items-center justify-center rounded-full bg-ink text-ground md:size-12">
					<PlayIcon size={16} />
				</span>
			</div>
		</div>
	);
}

/** App dashboard habit card (DESIGN.md §2.10), 342×164 in the 390 design. */
export function AppHabitCard({ sample }: { sample: HabitSample }) {
	return (
		<div className="flex h-[164px] flex-col overflow-hidden rounded-xl border border-transparent bg-surface p-4 dark:border-line os-dark:border-line">
			<div className="flex items-start justify-between gap-2.5">
				<span className="overflow-hidden text-[17px] leading-6 font-semibold tracking-[-0.01em] text-ellipsis whitespace-nowrap">
					{sample.name}
				</span>
				<OverflowIcon size={18} className="mt-[3px] flex-none text-ink" />
			</div>
			<div className="mt-1 flex items-baseline justify-between gap-2.5">
				<span className="font-sans text-[10px] leading-[1.3] font-semibold tracking-[0.1em] text-muted uppercase">
					{sample.streakLabel}
				</span>
				<span className="font-mono text-[13px] leading-[1.2] font-bold tracking-[-0.01em] tabular-nums">
					{sample.todayTotal}
				</span>
			</div>
			<div className="mt-3.5 flex items-end justify-between gap-3">
				<MiniHeatmap sample={sample} variant="app" />
				<span className="inline-flex size-10 flex-none items-center justify-center rounded-full bg-ink text-ground">
					<PlayIcon size={14} />
				</span>
			</div>
		</div>
	);
}
