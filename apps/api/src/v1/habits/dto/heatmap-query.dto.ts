import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, Matches } from "class-validator";

export class HeatmapQueryDto {
	@ApiPropertyOptional({
		format: "date",
		example: "2026-01-01",
		description:
			"Inclusive start date (YYYY-MM-DD). Defaults to 90 days before today; must be provided together with to.",
	})
	@IsOptional()
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	from?: string;

	@ApiPropertyOptional({
		format: "date",
		example: "2026-11-12",
		description:
			"Inclusive end date (YYYY-MM-DD). Defaults to today; must be provided together with from.",
	})
	@IsOptional()
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	to?: string;
}
