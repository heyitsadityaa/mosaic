import { ApiProperty } from "@nestjs/swagger";
import { IsInt, Min } from "class-validator";

export class UpdateEntryDto {
	@ApiProperty({
		type: "integer",
		example: 900,
		minimum: 1,
		description: "Replacement duration in seconds.",
	})
	@IsInt()
	@Min(1)
	durationSecs!: number;
}
