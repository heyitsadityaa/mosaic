export const habitKeys = {
	all: ["habits"] as const,
	active: () => [...habitKeys.all, "active"] as const,
	detail: (habitId: string) => [...habitKeys.all, "detail", habitId] as const,
};
