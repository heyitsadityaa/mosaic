import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, Matches } from "class-validator";

export class ListEntriesQueryDto {
	@ApiPropertyOptional({
		format: "date",
		example: "2026-11-12",
		description:
			"Inclusive start date (YYYY-MM-DD). Defaults to today when both dates are omitted; must be provided together with to.",
	})
	@IsOptional()
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	from?: string;

	@ApiPropertyOptional({
		format: "date",
		example: "2026-11-12",
		description:
			"Inclusive end date (YYYY-MM-DD). Defaults to today when both dates are omitted; must be provided together with from.",
	})
	@IsOptional()
	@Matches(/^\d{4}-\d{2}-\d{2}$/)
	to?: string;
}
