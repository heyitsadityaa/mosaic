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
import { CreateHabitDto } from "./dto/create-habit.dto.js";
import { HabitResponseDto } from "./dto/habit-response.dto.js";
import {
	HeatmapCellDto,
	heatmapResponseExample,
} from "./dto/heatmap-cell.dto.js";
import { HeatmapQueryDto } from "./dto/heatmap-query.dto.js";
import { UpdateHabitDto } from "./dto/update-habit.dto.js";
import { HabitsService } from "./habits.service.js";

@ApiTags("habits")
@ApiCookieAuth("session")
@ApiUnauthorizedResponse({ type: ErrorResponseDto })
@Controller({ path: "habits", version: "1" })
export class HabitsController {
	constructor(private readonly habitsService: HabitsService) {}

	@Post()
	@ApiOperation({ summary: "Create a habit" })
	@ApiCreatedResponse({ type: HabitResponseDto })
	@ApiBadRequestResponse({ type: ErrorResponseDto })
	create(
		@Session() session: SessionUser,
		@Body() createHabitDto: CreateHabitDto,
	) {
		return this.habitsService.create(session.user.id, createHabitDto);
	}

	@Get()
	@ApiOperation({ summary: "List active habits" })
	@ApiOkResponse({ type: [HabitResponseDto] })
	findAll(@Session() session: SessionUser) {
		return this.habitsService.findAll(session.user.id);
	}

	@Get(":habitId/heatmap")
	@ApiOperation({ summary: "Get a habit heatmap" })
	@ApiParam({ name: "habitId", format: "uuid", description: "Habit id." })
	@ApiOkResponse({
		type: [HeatmapCellDto],
		description:
			"Heatmap cells for the requested window. Days with multiple sessions are summed into one cell.",
		example: heatmapResponseExample,
	})
	@ApiBadRequestResponse({ type: ErrorResponseDto })
	@ApiNotFoundResponse({ type: ErrorResponseDto })
	getHeatmap(
		@Session() session: SessionUser,
		@Param("habitId", ParseUUIDPipe) habitId: string,
		@Query() query: HeatmapQueryDto,
	) {
		return this.habitsService.getHeatmap(
			session.user.id,
			session.user.timezone,
			habitId,
			query,
		);
	}

	@Get(":habitId")
	@ApiOperation({ summary: "Get a habit" })
	@ApiParam({ name: "habitId", format: "uuid", description: "Habit id." })
	@ApiOkResponse({ type: HabitResponseDto })
	@ApiNotFoundResponse({ type: ErrorResponseDto })
	findOne(
		@Param("habitId", ParseUUIDPipe) habitId: string,
		@Session() session: SessionUser,
	) {
		return this.habitsService.findOne(session.user.id, habitId);
	}

	@Patch(":habitId")
	@HttpCode(204)
	@ApiOperation({ summary: "Update a habit" })
	@ApiParam({ name: "habitId", format: "uuid", description: "Habit id." })
	@ApiNoContentResponse({ description: "Habit updated." })
	@ApiBadRequestResponse({ type: ErrorResponseDto })
	@ApiNotFoundResponse({ type: ErrorResponseDto })
	async update(
		@Param("habitId", ParseUUIDPipe) habitId: string,
		@Body() updateHabitDto: UpdateHabitDto,
		@Session() session: SessionUser,
	) {
		await this.habitsService.update(session.user.id, habitId, updateHabitDto);
	}

	@Delete(":habitId")
	@HttpCode(204)
	@ApiOperation({ summary: "Archive a habit" })
	@ApiParam({ name: "habitId", format: "uuid", description: "Habit id." })
	@ApiNoContentResponse({ description: "Habit archived." })
	@ApiNotFoundResponse({ type: ErrorResponseDto })
	async remove(
		@Param("habitId", ParseUUIDPipe) habitId: string,
		@Session() session: SessionUser,
	) {
		await this.habitsService.remove(session.user.id, habitId);
	}
}
