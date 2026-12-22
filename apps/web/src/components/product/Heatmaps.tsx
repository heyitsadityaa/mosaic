import {
	buildFullHeatmap,
	buildMiniHeatmap,
	type HabitSample,
} from "@/lib/heatmap";

const LEVEL_BG = {
	0: "bg-cell",
	1: "bg-heat-low",
	2: "bg-heat-mid",
	3: "bg-heat-high",
} as const;

type MiniHeatmapProps = {
	sample: HabitSample;
	/** "web" = landing habit cards (10px cells on desktop); "app" = 8px app cards. */
	variant?: "web" | "app";
};

export function MiniHeatmap({ sample, variant = "web" }: MiniHeatmapProps) {
	const { cells } = buildMiniHeatmap(sample);
	const sizing =
		variant === "app"
			? "[--mini-cell:8px] [--mini-gap:3px]"
			: "[--mini-cell:8px] [--mini-gap:3px] xl:[--mini-cell:10px] xl:[--mini-gap:4px]";

	return (
		<div
			className={`grid w-max flex-none grid-flow-col grid-cols-[repeat(17,var(--mini-cell))] grid-rows-[repeat(7,var(--mini-cell))] gap-[var(--mini-gap)] ${sizing}`}
			role="img"
			aria-label={`${sample.name} activity over the last 17 weeks. ${sample.streakLabel.toLowerCase()}, ${sample.todayTotal} logged today.`}
		>
			{cells.map((cell) => (
				<span
					key={cell.key}
					className={`block rounded-[2px] ${LEVEL_BG[cell.level]} ${
						cell.today
							? "[outline:1px_solid_var(--ink)] [outline-offset:-1px]"
							: ""
					}`}
				/>
			))}
		</div>
	);
}

export function FullHeatmap() {
	const data = buildFullHeatmap();

	return (
		<div
			className="mx-auto w-fit max-w-full rounded-none border-0 bg-transparent p-0 [--full-cell:min(20px,calc((100vw_-_130px)/13))] [--full-gap:4px] [--weekday-w:34px] md:mx-0 md:w-full md:max-w-[700px] md:rounded-xl md:border md:border-line md:bg-surface md:p-8 md:[--full-cell:28px] md:[--full-gap:6px] md:[--weekday-w:40px] xl:w-[640px] xl:max-w-full xl:[--full-cell:32px] xl:[--full-gap:6px]"
			data-reveal
		>
			<div className="flex items-baseline justify-between gap-4">
				<span className="text-[12px] leading-[1.3] font-bold tracking-[0.12em] uppercase">
					ACTIVITY
				</span>
				<span className="text-[11px] font-medium tracking-[0.02em] text-muted">
					LAST 3 MONTHS
				</span>
			</div>

			<div className="mt-4 flex" aria-hidden="true">
				<span className="w-[var(--weekday-w)] flex-none" />
				<div className="grid flex-1 grid-cols-[repeat(13,var(--full-cell))] gap-x-[var(--full-gap)] text-[10px] leading-[1.3] font-medium tracking-[0.08em] text-muted uppercase">
					{data.months.map((month, index) => (
						<span
							key={month.label}
							className={`whitespace-nowrap ${
								index === data.months.length - 1 ? "justify-self-end" : ""
							}`}
							style={{ gridColumn: month.column + 1 }}
						>
							{month.label}
						</span>
					))}
				</div>
			</div>

			<div className="mt-2 flex">
				<div
					className="grid w-[var(--weekday-w)] flex-none grid-rows-[repeat(7,var(--full-cell))] gap-[var(--full-gap)] text-[10px] leading-none font-medium tracking-[0.06em] text-muted uppercase"
					aria-hidden="true"
				>
					{data.weekdays.map((weekday) => (
						<span
							key={weekday.label}
							className="flex items-center"
							style={{ gridRow: weekday.row + 1 }}
						>
							{weekday.label}
						</span>
					))}
				</div>
				<fieldset
					className="m-0 grid min-w-0 grid-flow-col grid-cols-[repeat(13,var(--full-cell))] grid-rows-[repeat(7,var(--full-cell))] gap-[var(--full-gap)] border-0 p-0"
					aria-label="Deep Work activity heatmap for the last 13 weeks. Color intensity shows daily focus time: empty, under 30 minutes, 30 minutes to 1 hour 29 minutes, and 1 hour 30 minutes or more."
				>
					{data.cells.map((cell) => (
						<span
							key={cell.dateLabel}
							role="img"
							aria-label={`${cell.dateLabel}: ${cell.description}`}
							aria-current={cell.today ? "date" : undefined}
							className={`block rounded-[3px] ${
								cell.future ? "bg-transparent" : LEVEL_BG[cell.level]
							} ${
								cell.today
									? "[outline:1.5px_solid_var(--ink)] [outline-offset:-1.5px] md:[outline:2px_solid_var(--ink)] md:[outline-offset:-2px]"
									: ""
							}`}
						/>
					))}
				</fieldset>
			</div>

			<div
				className="mt-3.5 flex items-center justify-end gap-1.5 text-[10px] leading-none font-medium tracking-[0.08em] text-muted uppercase"
				aria-hidden="true"
			>
				<span>LESS</span>
				<span className="inline-flex gap-1">
					<span className={`block size-3.5 rounded-[2px] ${LEVEL_BG[0]}`} />
					<span className={`block size-3.5 rounded-[2px] ${LEVEL_BG[1]}`} />
					<span className={`block size-3.5 rounded-[2px] ${LEVEL_BG[2]}`} />
					<span className={`block size-3.5 rounded-[2px] ${LEVEL_BG[3]}`} />
				</span>
				<span>MORE</span>
			</div>
		</div>
	);
}
