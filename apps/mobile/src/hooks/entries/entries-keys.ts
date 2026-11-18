export const entriesKeys = {
	all: ["entries"] as const,
	list: (habitId: string) => [...entriesKeys.all, "list", habitId] as const,
};
