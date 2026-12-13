import {
	getSessionElapsedMs,
	useFocusSessionStore,
} from "@/stores/focus-session-store";
import { useEffect, useState } from "react";

/**
 * Reads the focus session for a habit and updates the displayed elapsed time
 * locally every 250 ms while the session is running. The store only keeps
 * timestamps, so this interval never writes back to it.
 */
export function useFocusElapsed(habitId: string | undefined) {
	const session = useFocusSessionStore((state) => state.session);
	const active = session?.habitId === habitId ? session : null;
	const [now, setNow] = useState(() => Date.now());

	const startedAt = active?.startedAt ?? null;

	useEffect(() => {
		if (startedAt === null) {
			return;
		}

		const timer = setInterval(() => setNow(Date.now()), 250);

		return () => clearInterval(timer);
	}, [startedAt]);

	return {
		isActive: active !== null,
		isRunning: active !== null,
		elapsedMs: active ? getSessionElapsedMs(active, now) : 0,
	};
}
