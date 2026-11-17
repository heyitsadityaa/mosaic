import type { ApiError } from "@/services/api/client";
import { archiveHabit } from "@/services/api/habits";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { habitKeys } from "./habit-keys";

export function useArchiveHabit(habitId: string) {
	const queryClient = useQueryClient();

	return useMutation<void, ApiError, string>({
		mutationFn: archiveHabit,
		onSuccess: () =>
			queryClient.invalidateQueries({
				queryKey: [
					habitKeys.active(),
					habitKeys.detail(habitId),
					habitKeys.heatmap(habitId),
				],
			}),
	});
}
