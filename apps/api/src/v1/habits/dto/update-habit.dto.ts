import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsHexColor, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class UpdateHabitDto {
	@ApiPropertyOptional({ example: "Morning run", description: "Habit name." })
	@IsOptional()
	@IsString()
	@IsNotEmpty()
	name?: string;

	@ApiPropertyOptional({ example: "#4F46E5", description: "Habit color." })
	@IsOptional()
	@IsHexColor()
	color?: string;
}
