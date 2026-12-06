import { ApiProperty } from "@nestjs/swagger";
import {
	HabitOption,
	HabitValueType,
	habitOptionsExample,
} from "./create-habit.dto.js";

export class HabitResponseDto {
	@ApiProperty({ format: "uuid" })
	id!: string;

	@ApiProperty({
		format: "uuid",
		description: "Owner id. Server-owned and never accepted in requests.",
	})
	userId!: string;

	@ApiProperty({ example: "Morning run" })
	name!: string;

	@ApiProperty({
		enum: HabitValueType,
		enumName: "HabitValueType",
		example: HabitValueType.Timer,
	})
	valueType!: HabitValueType;

	@ApiProperty({
		type: [HabitOption],
		nullable: true,
		example: habitOptionsExample,
	})
	options!: HabitOption[] | null;

	@ApiProperty({ type: String, nullable: true, example: "#4F46E5" })
	color!: string | null;

	@ApiProperty({ type: String, format: "date-time" })
	createdAt!: Date;

	@ApiProperty({ type: String, format: "date-time", nullable: true })
	archivedAt!: Date | null;
}
