import { ApiProperty } from "@nestjs/swagger";

export class HeatmapCellDto {
	@ApiProperty({ format: "date", example: "2026-11-12" })
	date!: string;

	@ApiProperty({
		type: "integer",
		example: 1800,
		description: "Total duration recorded on this day, in seconds.",
	})
	value!: number;
}
