import type { ApiError } from "@/services/api/client";
import {
	createHabit,
	type CreateHabitInput,
	type Habit,
} from "@/services/api/habits";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { habitKeys } from "./habit-keys";

export function useCreateHabit() {
	const queryClient = useQueryClient();

	return useMutation<Habit, ApiError, CreateHabitInput>({
		mutationFn: createHabit,
		onSuccess: (created) => {
			queryClient.setQueryData(habitKeys.detail(created.id), created);

			const habits = queryClient.getQueryData<Habit[]>(habitKeys.active());

			if (!habits) {
				// The list was never fetched. Do not seed it with only the new
				// habit; let the normal list query load everything.
				void queryClient.invalidateQueries({
					queryKey: habitKeys.active(),
				});
				return;
			}

			// A retry or double submit could deliver the same habit twice.
			if (habits.some((habit) => habit.id === created.id)) {
				return;
			}

			queryClient.setQueryData<Habit[]>(habitKeys.active(), [
				...habits,
				created,
			]);
		},
	});
}
