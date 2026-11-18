import type { ApiError } from "@/services/api/client";
import { archiveHabit, type Habit } from "@/services/api/habits";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { habitKeys } from "./habit-keys";

export function useArchiveHabit() {
	const queryClient = useQueryClient();

	return useMutation<void, ApiError, string>({
		mutationFn: archiveHabit,
		onSuccess: async (_data, habitId) => {
			// Remove the card immediately; the invalidations below reconcile with
			// the server without waiting for the refetch to hide it.
			queryClient.setQueryData<Habit[]>(habitKeys.active(), (habits) =>
				habits?.filter((habit) => habit.id !== habitId),
			);

			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: habitKeys.active(),
				}),
				queryClient.invalidateQueries({
					queryKey: habitKeys.detail(habitId),
				}),
				queryClient.invalidateQueries({
					queryKey: habitKeys.heatmap(habitId),
				}),
			]);
		},
	});
}
