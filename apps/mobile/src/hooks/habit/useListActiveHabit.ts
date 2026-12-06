import type { ApiError } from "@/services/api/client";
import { type Habit, listAllActiveHabits } from "@/services/api/habits";
import { useQuery } from "@tanstack/react-query";
import { habitKeys } from "./habit-keys";

/**
 * Active habits for the signed-in user.
 *
 * React Query passes an AbortSignal through `queryFn`; forwarding it lets an
 * unmounted or superseded query cancel the in-flight request.
 */
export function useListActiveHabit() {
	return useQuery<Habit[], ApiError>({
		queryKey: habitKeys.active(),
		queryFn: ({ signal }) => listAllActiveHabits(signal),
	});
}
