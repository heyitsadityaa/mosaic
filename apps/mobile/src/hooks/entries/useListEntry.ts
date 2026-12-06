import type { ApiError } from "@/services/api/client";
import { type Entry, listEntries } from "@/services/api/entries";
import { useQuery } from "@tanstack/react-query";
import { entriesKeys } from "./entries-keys";

export function useListEntry(habitId: string) {
	return useQuery<Entry[], ApiError>({
		queryKey: entriesKeys.list(habitId),
		queryFn: ({ signal }) => listEntries(habitId as string, signal),
		enabled: Boolean(habitId),
	});
}
