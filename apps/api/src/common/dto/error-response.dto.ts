import { ApiProperty } from "@nestjs/swagger";

export class ErrorResponseDto {
	@ApiProperty({ example: 404 })
	statusCode!: number;

	@ApiProperty({
		oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
		example: "Not Found",
		description:
			"Human-readable error message. Validation failures return an array.",
	})
	message!: string | string[];

	@ApiProperty({ example: "Not Found" })
	error!: string;
}
