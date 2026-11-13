import { ApiError } from "@/services/api/client";
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			// Keep the list fresh after a create without refetching immediately.
			staleTime: 100 * 60 * 0.5, // 30 Src
			gcTime: 100 * 60 * 5, // 5 min
			retry: (failureCount, error) =>
				failureCount < 2 &&
				(!(error instanceof ApiError) || error.statusCode >= 500),
		},
	},
});
