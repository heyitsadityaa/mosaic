import type { ApiError } from "@/services/api/client";
import { deleteEntry } from "@/services/api/entries";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { habitKeys } from "../habit/habit-keys";
import { entriesKeys } from "./entries-keys";

type DeleteEntryVariables = {
	habitId: string;
	entryId: string;
};

export function useDeleteEntry() {
	const queryClient = useQueryClient();

	return useMutation<void, ApiError, DeleteEntryVariables>({
		mutationFn: ({ habitId, entryId }) => deleteEntry(habitId, entryId),
		onSuccess: async (_entry, { habitId }) => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: entriesKeys.list(habitId),
				}),
				queryClient.invalidateQueries({ queryKey: habitKeys.heatmap(habitId) }),
			]);
		},
	});
}
