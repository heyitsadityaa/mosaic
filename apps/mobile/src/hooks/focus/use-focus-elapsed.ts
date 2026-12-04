import {
	getSessionElapsedMs,
	useFocusSessionStore,
} from "@/stores/focus-session-store";
import { useEffect, useState } from "react";

/**
 * Reads the focus session for a habit and updates the displayed elapsed time
 * locally every 250 ms while the segment is running. The store only keeps
 * timestamps, so this interval never writes back to it.
 */
export function useFocusElapsed(habitId: string | undefined) {
	const session = useFocusSessionStore((state) => state.session);
	const active = session?.habitId === habitId ? session : null;
	const [now, setNow] = useState(() => Date.now());

	const segmentStartedAt = active?.segmentStartedAt ?? null;

	useEffect(() => {
		if (segmentStartedAt === null) {
			return;
		}

		// A resumed segment starts at 0, so the previous tick is clamped to 0
		// until this interval reports the first fresh timestamp.
		const timer = setInterval(() => setNow(Date.now()), 250);

		return () => clearInterval(timer);
	}, [segmentStartedAt]);

	return {
		isActive: active !== null,
		isRunning: segmentStartedAt !== null,
		elapsedMs: active ? getSessionElapsedMs(active, now) : 0,
	};
}
