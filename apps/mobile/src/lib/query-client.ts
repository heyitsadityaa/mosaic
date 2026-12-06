import { ApiError } from "@/services/api/client";
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			// Keep the list fresh after a create without refetching immediately.
			staleTime: 1000 * 60 * 0.5, // 30 Sec
			gcTime: 1000 * 60 * 5, // 5 min
			retry: (failureCount, error) =>
				failureCount < 2 &&
				(!(error instanceof ApiError) || error.statusCode >= 500),
		},
	},
});
