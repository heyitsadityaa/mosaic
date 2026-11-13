import { authClient } from "@/lib/auth";
import axios, { type AxiosError } from "axios";
import { Platform } from "react-native";

export type ApiErrorResponseType = {
	statusCode: number;
	message: string | string[];
	error: string;
};

export const baseURL = process.env.EXPO_PUBLIC_API_URL;

if (!baseURL) {
	throw new Error("EXPO_PUBLIC_API_URL is not configured");
}

export class ApiError extends Error {
	constructor(
		readonly statusCode: number,
		readonly body: ApiErrorResponseType,
	) {
		super(formatApiMessage(body.message));
		this.name = "ApiError";
	}
}

/** Validation failures arrive as string[]; render them the same way everywhere. */
export function formatApiMessage(message: string | string[]): string {
	return Array.isArray(message) ? message.join(" ") : message;
}

export function getErrorMessage(error: unknown): string {
	return error instanceof ApiError ? error.message : "Something went wrong.";
}

export const apiClient = axios.create({
	baseURL,
	timeout: 15_000,
	// Needed for the web build; native requests use the cookie header below.
	withCredentials: true,
});

apiClient.interceptors.request.use(async (config) => {
	// Native apps have no browser cookie jar, so attach the Better Auth
	// session cookie explicitly. On web, the browser handles cookies.
	if (Platform.OS !== "web") {
		const cookie = await authClient.getCookie();

		if (cookie) {
			config.headers.set("cookie", cookie);
		}
	}

	return config;
});

apiClient.interceptors.response.use(
	(response) => response,
	(error: AxiosError<ApiErrorResponseType>) => {
		// Never wrap cancellations: React Query uses them to discard aborted queries.
		if (axios.isCancel(error)) {
			return Promise.reject(error);
		}

		const response = error.response;

		if (response?.data && typeof response.data === "object") {
			return Promise.reject(
				new ApiError(response.status, {
					statusCode: response.status,
					message: response.data.message ?? "The request failed.",
					error: response.data.error ?? response.statusText,
				}),
			);
		}

		return Promise.reject(
			new ApiError(response?.status ?? 0, {
				statusCode: response?.status ?? 0,
				message: response
					? "The request failed."
					: "Could not reach the server. Check your connection.",
				error: response?.statusText ?? "Network Error",
			}),
		);
	},
);
