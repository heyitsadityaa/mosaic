import { ApiProperty } from "@nestjs/swagger";

export class HeatmapCellDto {
	@ApiProperty({ format: "date", example: "2026-11-12" })
	date!: string;

	@ApiProperty({
		type: "integer",
		example: 2700,
		description:
			"Total duration recorded on this day, in seconds. Multiple sessions on the same day are summed into this single value.",
	})
	value!: number;
}

/**
 * Example response for the default 90-day heatmap window
 * (2026-08-14 through 2026-11-12).
 *
 * The backend only returns days with entries, so empty days are omitted.
 * Values such as 2700 and 5400 are sums of multiple sessions logged on the
 * same day.
 */
export const heatmapResponseExample: HeatmapCellDto[] = [
	{ date: "2026-08-14", value: 1800 },
	{ date: "2026-08-16", value: 2700 },
	{ date: "2026-08-18", value: 900 },
	{ date: "2026-08-20", value: 3600 },
	{ date: "2026-08-22", value: 1800 },
	{ date: "2026-08-24", value: 4500 },
	{ date: "2026-08-26", value: 2700 },
	{ date: "2026-08-28", value: 1800 },
	{ date: "2026-08-30", value: 5400 },
	{ date: "2026-09-01", value: 900 },
	{ date: "2026-09-03", value: 3600 },
	{ date: "2026-09-05", value: 2700 },
	{ date: "2026-09-07", value: 1800 },
	{ date: "2026-09-09", value: 3600 },
	{ date: "2026-09-11", value: 2700 },
	{ date: "2026-09-13", value: 1800 },
	{ date: "2026-09-15", value: 2700 },
	{ date: "2026-09-17", value: 2700 },
	{ date: "2026-09-19", value: 900 },
	{ date: "2026-09-21", value: 3600 },
	{ date: "2026-09-23", value: 1800 },
	{ date: "2026-09-25", value: 5400 },
	{ date: "2026-09-27", value: 1800 },
	{ date: "2026-09-29", value: 2700 },
	{ date: "2026-10-01", value: 900 },
	{ date: "2026-10-03", value: 3600 },
	{ date: "2026-10-05", value: 1800 },
	{ date: "2026-10-07", value: 4500 },
	{ date: "2026-10-09", value: 2700 },
	{ date: "2026-10-11", value: 1800 },
	{ date: "2026-10-13", value: 5400 },
	{ date: "2026-10-15", value: 900 },
	{ date: "2026-10-17", value: 3600 },
	{ date: "2026-10-19", value: 2700 },
	{ date: "2026-10-21", value: 1800 },
	{ date: "2026-10-23", value: 3600 },
	{ date: "2026-10-25", value: 2700 },
	{ date: "2026-10-27", value: 1800 },
	{ date: "2026-10-29", value: 2700 },
	{ date: "2026-10-31", value: 2700 },
	{ date: "2026-11-02", value: 900 },
	{ date: "2026-11-04", value: 3600 },
	{ date: "2026-11-06", value: 1800 },
	{ date: "2026-11-08", value: 5400 },
	{ date: "2026-11-10", value: 1800 },
	{ date: "2026-11-12", value: 2700 },
];
