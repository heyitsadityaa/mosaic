import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Param,
	ParseUUIDPipe,
	Patch,
	Post,
	Query,
} from "@nestjs/common";
import {
	ApiBadRequestResponse,
	ApiConflictResponse,
	ApiCookieAuth,
	ApiCreatedResponse,
	ApiNoContentResponse,
	ApiNotFoundResponse,
	ApiOkResponse,
	ApiOperation,
	ApiParam,
	ApiTags,
	ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { Session } from "@thallesp/nestjs-better-auth";
import { ErrorResponseDto } from "../../common/dto/error-response.dto.js";
import type { SessionUser } from "../../common/session.js";
import { CreateEntryDto } from "./dto/create-entry.dto.js";
import { EntryResponseDto } from "./dto/entry-response.dto.js";
import { ListEntriesQueryDto } from "./dto/list-entries-query.dto.js";
import { UpdateEntryDto } from "./dto/update-entry.dto.js";
import { EntriesService } from "./entries.service.js";

@ApiTags("entries")
@ApiCookieAuth("session")
@ApiUnauthorizedResponse({ type: ErrorResponseDto })
@Controller({ path: "entries", version: "1" })
export class EntriesController {
	constructor(private readonly entriesService: EntriesService) {}

	@Post(":habitId")
	@ApiOperation({ summary: "Log a timer entry" })
	@ApiParam({ name: "habitId", format: "uuid", description: "Habit id." })
	@ApiCreatedResponse({ type: EntryResponseDto })
	@ApiBadRequestResponse({ type: ErrorResponseDto })
	@ApiNotFoundResponse({ type: ErrorResponseDto })
	create(
		@Session() session: SessionUser,
		@Param("habitId", ParseUUIDPipe) habitId: string,
		@Body() createEntryDto: CreateEntryDto,
	) {
		return this.entriesService.create(
			session.user.id,
			session.user.timezone,
			habitId,
			createEntryDto,
		);
	}

	@Get(":habitId")
	@ApiOperation({ summary: "List entries for a habit" })
	@ApiParam({ name: "habitId", format: "uuid", description: "Habit id." })
	@ApiOkResponse({ type: [EntryResponseDto] })
	@ApiBadRequestResponse({ type: ErrorResponseDto })
	@ApiNotFoundResponse({ type: ErrorResponseDto })
	findAll(
		@Session() session: SessionUser,
		@Param("habitId", ParseUUIDPipe) habitId: string,
		@Query() query: ListEntriesQueryDto,
	) {
		return this.entriesService.findAll(
			session.user.id,
			session.user.timezone,
			habitId,
			query,
		);
	}

	@Patch(":habitId/:id")
	@HttpCode(204)
	@ApiOperation({ summary: "Update today's entry" })
	@ApiParam({ name: "habitId", format: "uuid", description: "Habit id." })
	@ApiParam({ name: "id", format: "uuid", description: "Entry id." })
	@ApiNoContentResponse({ description: "Entry updated." })
	@ApiBadRequestResponse({ type: ErrorResponseDto })
	@ApiNotFoundResponse({ type: ErrorResponseDto })
	@ApiConflictResponse({ type: ErrorResponseDto })
	async update(
		@Session() session: SessionUser,
		@Param("habitId", ParseUUIDPipe) habitId: string,
		@Param("id", ParseUUIDPipe) id: string,
		@Body() updateEntryDto: UpdateEntryDto,
	) {
		await this.entriesService.update(
			session.user.id,
			session.user.timezone,
			habitId,
			id,
			updateEntryDto,
		);
	}

	@Delete(":habitId/:id")
	@HttpCode(204)
	@ApiOperation({ summary: "Delete today's entry" })
	@ApiParam({ name: "habitId", format: "uuid", description: "Habit id." })
	@ApiParam({ name: "id", format: "uuid", description: "Entry id." })
	@ApiNoContentResponse({ description: "Entry deleted." })
	@ApiNotFoundResponse({ type: ErrorResponseDto })
	@ApiConflictResponse({ type: ErrorResponseDto })
	async remove(
		@Session() session: SessionUser,
		@Param("habitId", ParseUUIDPipe) habitId: string,
		@Param("id", ParseUUIDPipe) id: string,
	) {
		await this.entriesService.remove(
			session.user.id,
			session.user.timezone,
			habitId,
			id,
		);
	}
}
