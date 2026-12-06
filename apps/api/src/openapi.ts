import type { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

/**
 * Serves the OpenAPI document and Swagger UI.
 *
 * The UI lives outside the versioned API surface at `/api/docs`. Better Auth
 * routes are mounted as middleware rather than controllers, so they never
 * appear here by construction.
 */
export function setupOpenApi(app: INestApplication): void {
	const config = new DocumentBuilder()
		.setTitle("Mosaic API")
		.setDescription(
			[
				"Habit tracking API.",
				"",
				"All `/api/v1` routes except `/api/v1/health` require a Better Auth session cookie.",
				"Better Auth owns `/api/auth/*`; those routes are intentionally not part of this document.",
			].join("\n"),
		)
		.setVersion("1.0")
		.addTag("habits", "Habit definitions and heatmap reads")
		.addTag("entries", "Append-only timer entries")
		.addTag("health", "Liveness probe")
		.addCookieAuth(
			"better-auth.session_token",
			{
				type: "apiKey",
				description:
					"Better Auth session cookie. Sign in first; the browser sends it automatically when the docs are opened from the API origin. In production over HTTPS the cookie name is prefixed with __Secure-.",
			},
			"session",
		)
		.build();

	const documentFactory = () => SwaggerModule.createDocument(app, config);

	SwaggerModule.setup("api/docs", app, documentFactory, {
		customSiteTitle: "Mosaic API",
		jsonDocumentUrl: "api/docs/json",
		yamlDocumentUrl: "api/docs/yaml",
		swaggerOptions: {
			withCredentials: true,
			persistAuthorization: true,
			displayRequestDuration: true,
		},
	});
}
