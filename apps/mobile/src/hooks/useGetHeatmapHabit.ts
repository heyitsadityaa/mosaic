import type { ApiError } from "@/services/api/client";
import {
	getHabitHeatmap,
	type Heatmap,
	type HeatmapInput,
} from "@/services/api/habits";
import { useQuery } from "@tanstack/react-query";
import { habitKeys } from "./habit-keys";

export function useGetHeatmapHabit(
	habitId: string | undefined,
	input: HeatmapInput = {},
) {
	return useQuery<Heatmap, ApiError>({
		queryKey: habitKeys.heatmap(habitId ?? "", input),
		queryFn: ({ signal }) => getHabitHeatmap(habitId as string, input, signal),
		enabled: Boolean(habitId),
	});
}
