import { apiClient } from "./client";

export type CreateEntryInput = {
	durationSecs: number;
};

export type Entry = {
	id: string;
	habitId: string;
	happenedAt: string;
	entryDate: string;
	durationSecs: number | null;
	createdAt: string;
	updatedAt: string;
};

export type UpdateEntryInput = {
	durationSecs: number;
};

export const createEntry = async (
	habitId: string,
	input: CreateEntryInput,
): Promise<Entry> => {
	const { data } = await apiClient.post<Entry>(`/entries/${habitId}`, input);
	return data;
};

export const listEntries = async (
	habitId: string,
	signal?: AbortSignal,
): Promise<Entry[]> => {
	const { data } = await apiClient.get<Entry[]>(`/entries/${habitId}`, {
		signal,
	});
	return data;
};

// TODO: Remove this endpoint from backend and here this no need for the entries to be updated.
export const updateEntry = async (
	habitId: string,
	entryId: string,
	input: UpdateEntryInput,
): Promise<void> => {
	await apiClient.patch<void>(`/entries/${habitId}/${entryId}`, input);
};

export const deleteEntry = async (
	habitId: string,
	entryId: string,
): Promise<void> => {
	await apiClient.delete(`/entries/${habitId}/${entryId}`);
};
