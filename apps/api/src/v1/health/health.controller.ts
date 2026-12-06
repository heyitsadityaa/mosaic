import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AllowAnonymous } from "@thallesp/nestjs-better-auth";
import { HealthResponseDto } from "./dto/health-response.dto.js";

@ApiTags("health")
@Controller({ path: "health", version: "1" })
export class HealthController {
	@Get()
	@AllowAnonymous()
	@ApiOperation({ summary: "Liveness check" })
	@ApiOkResponse({ type: HealthResponseDto })
	check() {
		return { status: "ok" };
	}
}
