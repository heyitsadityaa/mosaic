import { cn } from "@/lib/utils";
import * as React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

export type HeatmapDatum = {
	date: string | Date;
	value: number;
	meta?: unknown;
};

export type HeatmapCell = {
	date: Date;
	key: string;
	value: number;
	level: number;
	label: string;
	disabled: boolean;
	/** True for dates after today (no data can exist yet). */
	future: boolean;
	meta?: unknown;
};

export type YearSelectorConfig = {
	/** Selectable years, newest first. Default: current year and the 4 before it. */
	years?: number[];
	className?: string;
};

export type LegendConfig = {
	show?: boolean;
	/** Default: "Less" */
	lessText?: React.ReactNode;
	/** Default: "More" */
	moreText?: React.ReactNode;
	/** Default: true (shows the arrow) */
	showArrow?: boolean;
	/** Default: "right" */
	placement?: "right" | "bottom";
	/** Default: "row" */
	direction?: "row" | "column";
	/** Default: true */
	showText?: boolean;
	/** Default: uses cellSize */
	swatchSize?: number;
	/** Default: uses cellGap */
	swatchGap?: number;
	className?: string;
};

export type AxisLabelsConfig = {
	/** Default: true */
	show?: boolean;
	/** Show weekday labels on left. Default: true */
	showWeekdays?: boolean;
	/** Show month labels on top. Default: true */
	showMonths?: boolean;
	/**
	 * Which weekday rows to label (0..6 in grid order top->bottom).
	 * Default: [1,3,5] => Mon/Wed/Fri when weekStartsOn=1 (nice uncluttered)
	 */
	weekdayIndices?: number[];
	/** Month label format. Default: "short" */
	monthFormat?: "short" | "long" | "numeric";
	/**
	 * Minimum spacing in weeks between month labels to avoid crowding.
	 * Default: 3
	 */
	minWeekSpacing?: number;
	className?: string;
};

export type HeatmapCalendarProps = {
	title?: string;
	data: HeatmapDatum[];
	/** Number of days ending at endDate (default 365). Ignored when year mode is active. */
	rangeDays?: number;
	endDate?: Date;
	weekStartsOn?: 0 | 1;

	/**
	 * Show a full calendar year (Jan 1 - Dec 31) instead of a rolling `rangeDays`
	 * window. Passing `year` puts the component in controlled mode; use
	 * `defaultYear` for an uncontrolled initial year, or just set `yearSelector`
	 * to enable year mode starting at the current year.
	 */
	year?: number;
	/** Uncontrolled initial year. Implies year mode even without `yearSelector`. */
	defaultYear?: number;
	/** Called when the year changes (selector click, or a controlled `year` update). */
	onYearChange?: (year: number) => void;
	/** Show a built-in year dropdown next to the title, or configure its year list. */
	yearSelector?: boolean | YearSelectorConfig;

	/** Cell size in px (default 12) */
	cellSize?: number;
	/** Gap between cells in px (default 3) */
	cellGap?: number;

	/** Called when a cell is clicked */
	onCellClick?: (cell: HeatmapCell) => void;

	/** Key of the cell to visually mark as selected. */
	selectedKey?: string;

	/** Formats a cell's raw value for its accessibility label. */
	formatValue?: (value: number) => string;

	/** Tailwind class names for levels 0..N (used when palette is not provided) */
	levelClassNames?: string[];

	/**
	 * How raw values map to intensity levels.
	 * - "fixed": use `thresholds` (or the built-in [2, 5, 10]) as absolute cutoffs.
	 * - "quantile": derive cutoffs from the distribution of values actually present
	 *   in `data`, so any unit (minutes, dollars, tickets...) fills the palette
	 *   instead of clustering into the top or bottom bucket.
	 * Default: "fixed"
	 */
	scale?: "fixed" | "quantile";

	/** Absolute cutoffs used when `scale` is "fixed". Default: [2, 5, 10] */
	thresholds?: number[];

	/** Full custom control over value -> level mapping (overrides `scale`/`thresholds`) */
	getLevel?: (value: number) => number;

	/**
	 * Direct color palette for levels 0..N (e.g. ["#eee", "#bbf7d0", ...] or "hsl(var(--primary) / 0.35)").
	 * If provided, it overrides levelClassNames for cell and legend coloring.
	 */
	palette?: string[];

	/** Configure legend, or set to false to hide */
	legend?: boolean | LegendConfig;

	/** Add axis labels (weekday + month) */
	axisLabels?: boolean | AxisLabelsConfig;

	/** Full custom legend render (overrides legend config UI) */
	renderLegend?: (args: {
		levelCount: number;
		levelClassNames: string[];
		palette?: string[];
		cellSize: number;
		cellGap: number;
	}) => React.ReactNode;

	/** Tooltip content override */
	renderTooltip?: (cell: HeatmapCell) => React.ReactNode;

	className?: string;
};

/* ---------------- utilities ---------------- */

function startOfDay(d: Date) {
	const x = new Date(d);
	x.setHours(0, 0, 0, 0);
	return x;
}

function addDays(d: Date, days: number) {
	const x = new Date(d);
	x.setDate(x.getDate() + days);
	return x;
}

function toKey(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

function toLocalDate(value: string | Date): Date {
	if (value instanceof Date) return value;

	// Date-only API values describe a calendar day, not an instant, so parse
	// them in local time instead of letting Date treat them as UTC midnight.
	const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
	if (!dateOnly) return new Date(value);

	const [, year, month, day] = dateOnly;
	return new Date(Number(year), Number(month) - 1, Number(day));
}

function startOfWeek(d: Date, weekStartsOn: 0 | 1) {
	const x = startOfDay(d);
	const day = x.getDay();
	const diff = (day - weekStartsOn + 7) % 7;
	x.setDate(x.getDate() - diff);
	return x;
}

/** Default GitHub-ish buckets: level = number of thresholds cleared. */
function levelFromThresholds(value: number, thresholds: number[]) {
	if (value <= 0) return 0;
	let level = 0;
	for (const t of thresholds) {
		if (value >= t) level++;
	}
	return level;
}

/**
 * Splits the positive values present in `data` into `levelCount - 1` quantile
 * buckets, so the palette is used proportionally regardless of unit/scale.
 * The first threshold is the minimum positive value, so any activity is
 * visually distinct from an empty day.
 */
function quantileThresholds(values: number[], levelCount: number) {
	const positive = values.filter((v) => v > 0).sort((a, b) => a - b);
	const bucketCount = Math.max(1, levelCount - 1);
	if (positive.length === 0) return [] as number[];

	const thresholds: number[] = [positive[0]];
	for (let i = 1; i < bucketCount; i++) {
		const idx = Math.min(
			positive.length - 1,
			Math.floor((positive.length * i) / bucketCount) - 1,
		);
		thresholds.push(positive[Math.max(0, idx)]);
	}
	return thresholds;
}

function clampLevel(level: number, levelCount: number) {
	return Math.max(0, Math.min(levelCount - 1, level));
}

function bgStyleForLevel(level: number, palette?: string[]) {
	if (!palette?.length) return undefined;
	const idx = clampLevel(level, palette.length);
	return { backgroundColor: palette[idx] };
}

function sameMonth(a: Date, b: Date) {
	return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function formatMonth(d: Date, fmt: "short" | "long" | "numeric") {
	if (fmt === "numeric") {
		const yy = String(d.getFullYear()).slice(-2);
		return `${d.getMonth() + 1}/${yy}`;
	}
	return d.toLocaleDateString(undefined, { month: fmt });
}

function defaultYearOptions(currentYear: number, count = 5) {
	return Array.from({ length: count }, (_, i) => currentYear - i);
}

function weekdayLabelForIndex(index: number, weekStartsOn: 0 | 1) {
	// index is 0..6 in grid row order (top->bottom).
	// actual weekday = weekStartsOn + index
	const actualDay = (weekStartsOn + index) % 7;
	// stable reference week (UTC)
	const base = new Date(Date.UTC(2024, 0, 7 + actualDay));
	return base.toLocaleDateString(undefined, { weekday: "short" }).toUpperCase();
}

/* ---------------- component ---------------- */

export function HeatmapCalendar({
	title = "Activity",
	data,
	rangeDays = 365,
	endDate = new Date(),
	weekStartsOn = 1,
	year,
	defaultYear,
	onYearChange,
	yearSelector,
	cellSize = 12,
	cellGap = 3,
	onCellClick,
	selectedKey,
	formatValue,
	levelClassNames,
	palette,
	scale = "fixed",
	thresholds,
	getLevel: getLevelProp,
	legend = true,
	axisLabels = true,
	renderLegend,
	renderTooltip,
	className,
}: HeatmapCalendarProps) {
	// Default classes are semantic => good in light/dark
	const levels = levelClassNames ?? [
		"bg-muted",
		"bg-primary/20",
		"bg-primary/35",
		"bg-primary/55",
		"bg-primary/75",
	];

	const levelCount = palette?.length ? palette.length : levels.length;

	const legendCfg: LegendConfig =
		legend === true ? {} : legend === false ? { show: false } : legend;

	const axisCfg: AxisLabelsConfig =
		axisLabels === true
			? {}
			: axisLabels === false
				? { show: false }
				: axisLabels;

	const showAxis = axisCfg.show ?? true;
	const showWeekdays = axisCfg.showWeekdays ?? true;
	const showMonths = axisCfg.showMonths ?? true;
	const weekdayIndices = axisCfg.weekdayIndices ?? [1, 3, 5];
	const monthFormat = axisCfg.monthFormat ?? "short";
	const minWeekSpacing = axisCfg.minWeekSpacing ?? 3;

	const today = startOfDay(new Date());

	const yearModeActive =
		year !== undefined || defaultYear !== undefined || Boolean(yearSelector);
	const isYearControlled = year !== undefined;
	const [uncontrolledYear, setUncontrolledYear] = React.useState(
		() => defaultYear ?? year ?? today.getFullYear(),
	);
	const currentYear = isYearControlled ? year : uncontrolledYear;

	const setYear = React.useCallback(
		(y: number) => {
			if (!isYearControlled) setUncontrolledYear(y);
			onYearChange?.(y);
		},
		[isYearControlled, onYearChange],
	);

	const end = yearModeActive
		? startOfDay(new Date(currentYear, 11, 31))
		: startOfDay(endDate);
	const start = yearModeActive
		? startOfDay(new Date(currentYear, 0, 1))
		: addDays(end, -(rangeDays - 1));

	const yearSelectorCfg: YearSelectorConfig | null =
		yearSelector === false || yearSelector === undefined
			? null
			: yearSelector === true
				? {}
				: yearSelector;
	const yearOptions = yearSelectorCfg?.years ?? defaultYearOptions(currentYear);

	const valueMap = React.useMemo(() => {
		const map = new Map<string, { value: number; meta?: unknown }>();
		for (const item of data) {
			const d = toLocalDate(item.date);
			const key = toKey(d);

			const prev = map.get(key);
			const nextVal = (prev?.value ?? 0) + (item.value ?? 0); // sum merge
			map.set(key, { value: nextVal, meta: item.meta ?? prev?.meta });
		}
		return map;
	}, [data]);

	const resolvedThresholds = React.useMemo(() => {
		if (scale === "quantile") {
			const values = Array.from(valueMap.values(), (v) => v.value);
			return quantileThresholds(values, levelCount);
		}
		return thresholds ?? [2, 5, 10];
	}, [scale, thresholds, valueMap, levelCount]);

	const getLevel = React.useCallback(
		(value: number) =>
			getLevelProp?.(value) ?? levelFromThresholds(value, resolvedThresholds),
		[getLevelProp, resolvedThresholds],
	);

	const firstWeek = startOfWeek(start, weekStartsOn);
	const totalDays =
		Math.ceil((end.getTime() - firstWeek.getTime()) / 86400000) + 1;
	const weeks = Math.ceil(totalDays / 7);

	const cells = React.useMemo(() => {
		const result: HeatmapCell[] = [];
		for (let w = 0; w < weeks; w++) {
			for (let d = 0; d < 7; d++) {
				const date = addDays(firstWeek, w * 7 + d);
				const inRange = date >= start && date <= end;
				const isFuture = date > today;
				const key = toKey(date);

				const value = inRange ? (valueMap.get(key)?.value ?? 0) : 0;
				const meta = inRange ? valueMap.get(key)?.meta : undefined;
				const level = inRange && !isFuture ? getLevel(value) : 0;

				result.push({
					date,
					key,
					value,
					level: clampLevel(level, levelCount),
					disabled: !inRange,
					future: inRange && isFuture,
					meta,
					label: date.toLocaleDateString(undefined, {
						year: "numeric",
						month: "short",
						day: "numeric",
					}),
				});
			}
		}
		return result;
	}, [end, firstWeek, getLevel, levelCount, start, today, valueMap, weeks]);

	const columns = React.useMemo(() => {
		const result: HeatmapCell[][] = [];
		for (let i = 0; i < weeks; i++) {
			result.push(cells.slice(i * 7, i * 7 + 7));
		}
		return result;
	}, [cells, weeks]);

	const monthLabels = React.useMemo(() => {
		if (!showAxis || !showMonths)
			return [] as { colIndex: number; text: string }[];

		const labels: { colIndex: number; text: string }[] = [];
		let lastLabeledWeek = -999;

		for (let i = 0; i < columns.length; i++) {
			const col = columns[i];
			const firstInCol = col.find((c) => !c.disabled)?.date ?? col[0].date;

			const prevCol = i > 0 ? columns[i - 1] : null;
			const prevFirst =
				prevCol?.find((c) => !c.disabled)?.date ?? prevCol?.[0]?.date;

			const monthChanged = !prevFirst || !sameMonth(firstInCol, prevFirst);

			if (monthChanged && i - lastLabeledWeek >= minWeekSpacing) {
				labels.push({
					colIndex: i,
					text: formatMonth(firstInCol, monthFormat),
				});
				lastLabeledWeek = i;
			}
		}

		return labels;
	}, [columns, showAxis, showMonths, monthFormat, minWeekSpacing]);

	/* ---------------- legend ---------------- */

	const showLegend = legendCfg.show ?? true;
	const placement = legendCfg.placement ?? "right";
	const direction = legendCfg.direction ?? "row";
	const showText = legendCfg.showText ?? true;
	const showArrow = legendCfg.showArrow ?? true;
	const lessText = legendCfg.lessText ?? "Less";
	const moreText = legendCfg.moreText ?? "More";
	const swatchSize = legendCfg.swatchSize ?? cellSize;
	const swatchGap = legendCfg.swatchGap ?? cellGap;

	const legendUI = renderLegend ? (
		renderLegend({
			levelCount,
			levelClassNames: levels,
			palette,
			cellSize,
			cellGap,
		})
	) : !showLegend ? null : (
		<View className={cn("shrink-0", legendCfg.className)}>
			{showText ? (
				<Text className="mb-2 text-xs text-muted-foreground">
					{lessText} {showArrow ? "→" : null} {moreText}
				</Text>
			) : null}

			<View
				className={cn(
					"items-center",
					direction === "row" ? "flex-row" : "flex-col",
				)}
				style={{ gap: swatchGap }}
			>
				{Array.from({ length: levelCount }).map((_, i) => {
					const cls = levels[clampLevel(i, levels.length)];
					return (
						<View
							key={i}
							className={cn("rounded-sm", !palette?.length && cls)}
							style={{
								width: swatchSize,
								height: swatchSize,
								...(bgStyleForLevel(i, palette) ?? {}),
							}}
						/>
					);
				})}
			</View>
		</View>
	);

	const weekdayLabelWidth = showAxis && showWeekdays ? 44 : 0;
	const [yearMenuOpen, setYearMenuOpen] = React.useState(false);

	return (
		<View className={cn("bg-card rounded-card p-4 gap-4", className)}>
			{title || yearSelectorCfg ? (
				<View className="flex-row items-center justify-between gap-2">
					{title ? (
						<Text className="font-inter font-semibold text-base text-card-foreground">
							{title}
						</Text>
					) : (
						<View />
					)}
					{yearSelectorCfg ? (
						<View className={cn("relative", yearSelectorCfg.className)}>
							<Pressable
								className="h-9 flex-row items-center gap-1 rounded-md border border-input bg-background px-3"
								onPress={() => setYearMenuOpen((open) => !open)}
								accessibilityRole="button"
								accessibilityLabel={`Selected year ${currentYear}`}
								accessibilityHint="Opens the year selector"
							>
								<Text className="text-sm text-foreground">{currentYear}</Text>
								<Text className="text-sm text-muted-foreground">⌄</Text>
							</Pressable>
							{yearMenuOpen ? (
								<View className="absolute right-0 top-10 z-50 min-w-24 rounded-md border border-border bg-popover p-1 shadow-md">
									{yearOptions.map((option) => (
										<Pressable
											key={option}
											className={cn(
												"rounded-sm px-3 py-2",
												option === currentYear && "bg-accent",
											)}
											onPress={() => {
												setYear(option);
												setYearMenuOpen(false);
											}}
											accessibilityRole="menuitem"
										>
											<Text
												className={cn(
													"text-sm text-popover-foreground",
													option === currentYear && "font-inter font-semibold",
												)}
											>
												{option}
											</Text>
										</Pressable>
									))}
								</View>
							) : null}
						</View>
					) : null}
				</View>
			) : null}

			<ScrollView
				horizontal
				showsHorizontalScrollIndicator={false}
				contentContainerStyle={{
					gap: 16,
					flexDirection: placement === "bottom" ? "column" : "row",
				}}
			>
				<View className={cn("shrink-0", axisCfg.className)}>
					{showAxis && showMonths ? (
						<View
							className="flex-row items-end"
							style={{ paddingLeft: weekdayLabelWidth }}
						>
							<View
								className="relative"
								style={{
									height: 18,
									width: columns.length * (cellSize + cellGap) - cellGap,
								}}
							>
								{monthLabels.map((month) => (
									<Text
										key={month.colIndex}
										className="absolute text-xs text-muted-foreground"
										style={{
											left: month.colIndex * (cellSize + cellGap),
											top: 0,
										}}
									>
										{month.text}
									</Text>
								))}
							</View>
						</View>
					) : null}

					<View className="flex-row">
						{showAxis && showWeekdays ? (
							<View
								className="mr-2 flex-col"
								style={{ gap: cellGap }}
								accessible={false}
							>
								{Array.from({ length: 7 }).map((_, rowIndex) => (
									<View
										key={rowIndex}
										className="items-end justify-center"
										style={{ width: 40, height: cellSize }}
									>
										<Text className="text-xs text-muted-foreground">
											{weekdayIndices.includes(rowIndex)
												? weekdayLabelForIndex(rowIndex, weekStartsOn)
												: ""}
										</Text>
									</View>
								))}
							</View>
						) : null}

						<View
							className="flex-row"
							style={{ gap: cellGap }}
							accessible
							accessibilityLabel="Heatmap calendar"
						>
							{columns.map((column, columnIndex) => (
								<View
									key={columnIndex}
									className="flex-col"
									style={{ gap: cellGap }}
								>
									{column.map((cell) => {
										const levelClassName =
											levels[clampLevel(cell.level, levels.length)];
										const inactive = cell.disabled || cell.future;
										const isSelected = selectedKey === cell.key && !inactive;
										const formattedValue = formatValue
											? formatValue(cell.value)
											: `${cell.value} ${
													cell.value === 1 ? "event" : "events"
												}`;
										const label = cell.disabled
											? "Outside range"
											: cell.future
												? `${cell.label}: Upcoming`
												: `${cell.label}: ${formattedValue}`;

										return (
											<Pressable
												key={cell.key}
												disabled={inactive || !onCellClick}
												onPress={() => onCellClick?.(cell)}
												className={cn(
													"rounded-sm",
													!palette?.length && levelClassName,
													inactive && "opacity-30",
													isSelected && "border-2 border-foreground",
												)}
												style={{
													width: cellSize,
													height: cellSize,
													...(bgStyleForLevel(cell.level, palette) ?? {}),
												}}
												accessible
												accessibilityRole={onCellClick ? "button" : undefined}
												accessibilityLabel={label}
												accessibilityState={
													isSelected ? { selected: true } : undefined
												}
												accessibilityHint={
													inactive || !onCellClick
														? undefined
														: "Shows activity details"
												}
											/>
										);
									})}
								</View>
							))}
						</View>
					</View>
				</View>

				{placement === "bottom" ? (
					<View className="self-start">{legendUI}</View>
				) : (
					<View className="justify-center">{legendUI}</View>
				)}
			</ScrollView>
		</View>
	);
}
