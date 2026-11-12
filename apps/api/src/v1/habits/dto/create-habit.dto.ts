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
	@ApiProperty({ example: "option-1", description: "Stable option id." })
	@IsString()
	@IsNotEmpty()
	id!: string;

	@ApiProperty({ example: "Option 1", description: "Human-readable label." })
	@IsString()
	@IsNotEmpty()
	label!: string;
}

/** Four-option example shared by the OpenAPI request and response schemas. */
export const habitOptionsExample: HabitOption[] = [
	{ id: "option-1", label: "Option 1" },
	{ id: "option-2", label: "Option 2" },
	{ id: "option-3", label: "Option 3" },
	{ id: "option-4", label: "Option 4" },
];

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
		example: habitOptionsExample,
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
