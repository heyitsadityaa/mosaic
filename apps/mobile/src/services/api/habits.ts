// Read about query Cancellation and AbortSignal in Tanstack query.
// figure out how error handling is being done?
// Figure out how ApiErrorResponseType should be created for global error handling. And format of the error message should be consistent everywhere.
// Next Step:
// Check opencode "OpenAPI page for apps/api" Session for feedback.
// Custom hooks needs to be created for each function.

import { apiClient } from "./client";

export type HabitValueType = "timer" | "binary" | "number" | "options";

export type CreateHabitInput = {
	name: string;
	valueType: HabitValueType;
	options?: HabitOption[];
	color?: string;
};

export type HabitOption = {
	id: string;
	label: string;
};

export type Habit = {
	id: string;
	userId: string;
	name: string;
	valueType: HabitValueType;
	options?: HabitOption[] | null;
	color?: string | null;
	createdAt: string;
	archivedAt: string | null;
};

export type UpdateHabitInput =
	| { name?: string; color: string }
	| { name: string; color?: string };

export type HeatmapInput = {
	from?: string; // Inclusive start date (YYYY-MM-DD). Defaults to 90 days before today; must be provided together with to.
	to?: string; // Inclusive end date (YYYY-MM-DD). Defaults to today; must be provided together with from.
};

export type HeatmapCell = {
	date: string;
	value: number;
};

export type Heatmap = HeatmapCell[];

export const createHabit = async (input: CreateHabitInput): Promise<Habit> => {
	const { data } = await apiClient.post<Habit>("/habits", input);
	return data; // figure out how error handling is being done?
};

export const listAllActiveHabits = async (
	signal?: AbortSignal,
): Promise<Habit[]> => {
	const { data } = await apiClient.get<Habit[]>(`/habits`, { signal });
	return data;
};

export const getHabit = async (
	habitId: string,
	signal?: AbortSignal,
): Promise<Habit> => {
	const { data } = await apiClient.get<Habit>(`/habits/${habitId}`, { signal });
	return data;
};

export async function getHabitHeatmap(
	habitId: string,
	input: HeatmapInput = {},
	signal?: AbortSignal,
): Promise<HeatmapCell[]> {
	const { data } = await apiClient.get<HeatmapCell[]>(
		`/habits/${habitId}/heatmap`,
		{ params: input, signal },
	);
	return data;
}

export const updateHabit = async (
	habitId: string,
	input: UpdateHabitInput,
): Promise<void> => {
	await apiClient.patch<void>(`/habits/${habitId}`, input);
};

export const archiveHabit = async (habitId: string): Promise<void> => {
	// This function turns isAchieved: true in Habit Schema Table by making api request to the backend, and does not delete the habit.
	await apiClient.delete(`/habits/${habitId}`);
};
