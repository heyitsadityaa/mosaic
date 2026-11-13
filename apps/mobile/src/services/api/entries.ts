import { apiClient } from "./client";

export const createEntries = async (habitId: string) => {
	const { data } = await apiClient.post(`/entries/${habitId}`);
	return data;
};

export const getEntries = async (habitId: string) => {
	const { data } = await apiClient.get(`/entries/${habitId}`);
	return data;
};

export const updateEntries = async (habitId: string, entryId: string) => {
	await apiClient.patch(`/entries/${habitId}/${entryId}`);
};

export const deleteEntries = async (habitId: string, entryId: string) => {
	await apiClient.delete(`/entries/${habitId}/${entryId}`);
};
