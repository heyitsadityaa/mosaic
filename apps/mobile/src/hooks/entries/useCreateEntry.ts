import type { ApiError } from "@/services/api/client";
import {
	createEntry,
	type CreateEntryInput,
	type Entry,
} from "@/services/api/entries";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { habitKeys } from "../habit/habit-keys";
import { entriesKeys } from "./entries-keys";

type CreateEntryVariables = {
	habitId: string;
	input: CreateEntryInput;
};

export function useCreateEntry() {
	const queryClient = useQueryClient();

	return useMutation<Entry, ApiError, CreateEntryVariables>({
		mutationFn: ({ habitId, input }) => createEntry(habitId, input),
		onSuccess: async (_entry, { habitId }) => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: entriesKeys.list(habitId),
				}),
				queryClient.invalidateQueries({
					queryKey: habitKeys.heatmap(habitId),
				}),
			]);
		},
	});
}
