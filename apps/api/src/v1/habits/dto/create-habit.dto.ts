import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsArray,
	IsEnum,
	IsHexColor,
	IsNotEmpty,
	IsOptional,
	IsString,
	ValidateIf,
	ValidateNested,
} from "class-validator";

export enum HabitValueType {
	Timer = "timer",
	Binary = "binary",
	Number = "number",
	Options = "options",
}

export class HabitOption {
	@ApiProperty({ example: "deep-work", description: "Stable option id." })
	@IsString()
	@IsNotEmpty()
	id!: string;

	@ApiProperty({ example: "Deep work", description: "Human-readable label." })
	@IsString()
	@IsNotEmpty()
	label!: string;
}

export class CreateHabitDto {
	@ApiProperty({ example: "Morning run", description: "Habit name." })
	@IsString()
	@IsNotEmpty()
	name!: string;

	@ApiProperty({
		enum: HabitValueType,
		enumName: "HabitValueType",
		example: HabitValueType.Timer,
		description: "Immutable value type. Phase 1 supports timer.",
	})
	@IsEnum(HabitValueType)
	valueType!: HabitValueType;

	@ApiPropertyOptional({
		type: [HabitOption],
		description: "Options for an options habit.",
	})
	@IsOptional()
	@ValidateIf((dto) => dto.valueType === HabitValueType.Options)
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => HabitOption)
	options?: HabitOption[];

	@ApiPropertyOptional({ example: "#4F46E5", description: "Habit color." })
	@IsOptional()
	@IsHexColor()
	color?: string;
}
