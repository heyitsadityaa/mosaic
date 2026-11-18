import type { ApiError } from "@/services/api/client";
import { updateHabit, type UpdateHabitInput } from "@/services/api/habits";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { habitKeys } from "./habit-keys";

type UpdateHabitVariables = {
	habitId: string;
	input: UpdateHabitInput;
};

export function useUpdateHabit() {
	const queryClient = useQueryClient();

	return useMutation<void, ApiError, UpdateHabitVariables>({
		mutationFn: ({ habitId, input }) => updateHabit(habitId, input),
		onSuccess: async (_data, { habitId }) => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: habitKeys.detail(habitId),
				}),
				queryClient.invalidateQueries({
					queryKey: habitKeys.active(),
				}),
			]);
		},
	});
}
