import { ApiProperty } from "@nestjs/swagger";
import { IsInt, Min } from "class-validator";

export class CreateEntryDto {
	@ApiProperty({
		type: "integer",
		example: 900,
		minimum: 1,
		description: "Duration of the session in seconds.",
	})
	@IsInt()
	@Min(1)
	durationSecs!: number;
}
