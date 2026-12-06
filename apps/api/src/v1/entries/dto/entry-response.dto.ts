import { ApiProperty } from "@nestjs/swagger";

export class EntryResponseDto {
	@ApiProperty({ format: "uuid" })
	id!: string;

	@ApiProperty({ format: "uuid" })
	habitId!: string;

	@ApiProperty({
		type: String,
		format: "date-time",
		description: "Instant the session was recorded.",
	})
	happenedAt!: Date;

	@ApiProperty({
		format: "date",
		example: "2026-11-12",
		description: "Server-derived calendar day in the user's timezone.",
	})
	entryDate!: string;

	@ApiProperty({
		type: "integer",
		nullable: true,
		minimum: 1,
		example: 900,
		description: "Duration of the session in seconds.",
	})
	durationSecs!: number | null;

	@ApiProperty({ type: String, format: "date-time" })
	createdAt!: Date;

	@ApiProperty({ type: String, format: "date-time" })
	updatedAt!: Date;
}
