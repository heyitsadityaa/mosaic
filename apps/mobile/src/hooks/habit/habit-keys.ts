import type { HeatmapInput } from "@/services/api/habits";

export const habitKeys = {
	all: ["habits"] as const,
	active: () => [...habitKeys.all, "active"] as const,
	detail: (habitId: string) => [...habitKeys.all, "detail", habitId] as const,
	heatmap: (habitId: string, { from, to }: HeatmapInput = {}) =>
		[...habitKeys.all, "heatmap", habitId, { from, to }] as const,
};
