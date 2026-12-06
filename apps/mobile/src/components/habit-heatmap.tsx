import {
	HeatmapCalendar,
	type HeatmapCalendarProps,
	type HeatmapCell,
	type HeatmapDatum,
} from "@/components/heatmap-calendar";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { formatDuration } from "@/lib/format-duration";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { View } from "react-native";

export type HabitHeatmapVariant = "detail" | "compact";

const LEVEL_CLASS_NAMES = [
	"bg-heatmap-empty",
	"bg-chart-1",
	"bg-chart-2",
	"bg-chart-3",
	"bg-heatmap-strong",
];

type VariantConfig = {
	cellSize: number;
	cellGap: number;
	legend: HeatmapCalendarProps["legend"];
	axisLabels: HeatmapCalendarProps["axisLabels"];
	skeletonClassName: string;
};

const VARIANTS = {
	detail: {
		cellSize: 18,
		cellGap: 3,
		legend: {
			lessText: "Less",
			moreText: "More",
			placement: "bottom",
		},
		axisLabels: {
			showMonths: true,
			showWeekdays: true,
			weekdayIndices: [1, 3, 5],
			monthFormat: "short",
			minWeekSpacing: 3,
		},
		skeletonClassName: "h-[180px]",
	},
	compact: {
		cellSize: 10,
		cellGap: 2,
		legend: false,
		axisLabels: false,
		skeletonClassName: "h-[82px]",
	},
} satisfies Record<HabitHeatmapVariant, VariantConfig>;

export type HabitHeatmapProps = {
	data?: HeatmapDatum[];
	variant?: HabitHeatmapVariant;
	className?: string;
};

export function HabitHeatmapSkeleton({
	variant = "detail",
	className,
}: {
	variant?: HabitHeatmapVariant;
	className?: string;
}) {
	return (
		<Skeleton
			className={cn(
				"w-full rounded-md",
				VARIANTS[variant].skeletonClassName,
				className,
			)}
		/>
	);
}

export function HabitHeatmap({
	data,
	variant = "detail",
	className,
}: HabitHeatmapProps) {
	const config = VARIANTS[variant];
	const isCompact = variant === "compact";
	const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);

	return (
		<View className={cn("w-full", className)}>
			<HeatmapCalendar
				title=""
				data={data ?? []}
				scale="quantile"
				levelClassNames={LEVEL_CLASS_NAMES}
				rangeDays={90}
				cellSize={config.cellSize}
				cellGap={config.cellGap}
				legend={config.legend}
				axisLabels={config.axisLabels}
				selectedKey={isCompact ? undefined : selectedCell?.key}
				formatValue={formatDuration}
				onCellClick={
					isCompact
						? undefined
						: (cell) =>
								setSelectedCell((current) =>
									current?.key === cell.key ? null : cell,
								)
				}
				className="w-full bg-transparent p-0 gap-0"
			/>

			{isCompact ? null : (
				<View
					className="mt-3 h-5 flex-row items-center justify-between"
					accessible
					accessibilityLiveRegion="polite"
				>
					{selectedCell ? (
						<>
							<Text
								className="font-inter text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground"
								numberOfLines={1}
							>
								{selectedCell.label}
							</Text>
							<Text className="font-mono text-sm font-bold">
								{formatDuration(selectedCell.value)}
							</Text>
						</>
					) : (
						<Text className="font-inter text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
							Tap a day to see its total
						</Text>
					)}
				</View>
			)}
		</View>
	);
}
