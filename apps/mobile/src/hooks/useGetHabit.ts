import type { ApiError } from "@/services/api/client";
import { getHabit, type Habit } from "@/services/api/habits";
import { useQuery } from "@tanstack/react-query";
import { habitKeys } from "./habit-keys";

export function useGetHabit(habitId: string | undefined) {
	return useQuery<Habit, ApiError>({
		queryKey: habitKeys.detail(habitId ?? ""),
		queryFn: ({ signal }) => getHabit(habitId as string, signal),
		enabled: Boolean(habitId),
	});
}
