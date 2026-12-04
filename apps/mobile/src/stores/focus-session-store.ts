import { create } from "zustand";

export type FocusSegment = {
	id: string;
	habitId: string;
	startedAt: number;
	endedAt: number;
	durationSecs: number;
};

export type FocusSession = {
	habitId: string;
	habitName: string;
	segmentId: string;
	/** Epoch milliseconds when the current running segment began. */
	segmentStartedAt: number | null;
	/** Elapsed time of the current segment while paused. */
	pausedElapsedMs: number;
};

export type HabitRef = {
	id: string;
	name: string;
};

export type NativePausePayload = {
	habitId: string;
	habitName: string;
	segmentId: string;
	segment: FocusSegment | null;
	elapsedMs: number;
};

export type NativeResumePayload = {
	habitId: string;
	habitName: string;
	segmentId: string;
	resumedAt: number;
};

export type NativeClosePayload = {
	segment: FocusSegment | null;
};

type FocusSessionState = {
	session: FocusSession | null;
	pendingSegments: FocusSegment[];
	saveError: string | null;
	start: (habit: HabitRef, now?: number) => void;
	toggleHabit: (habit: HabitRef, now?: number) => void;
	pause: (now?: number) => FocusSegment | null;
	resume: (now?: number) => void;
	close: (now?: number) => FocusSegment | null;
	applyNativePause: (payload: NativePausePayload) => void;
	applyNativeResume: (payload: NativeResumePayload) => void;
	applyNativeClose: (payload: NativeClosePayload) => void;
	enqueueSegments: (segments: FocusSegment[]) => void;
	ackSegment: (id: string) => void;
	setSaveError: (message: string | null) => void;
	restore: (session: FocusSession | null) => void;
	reset: () => void;
};

function createSegmentId() {
	return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function finalizeSegment(
	session: FocusSession,
	endedAt: number,
): FocusSegment | null {
	if (session.segmentStartedAt === null) {
		return null;
	}

	const durationSecs = Math.floor(
		Math.max(0, endedAt - session.segmentStartedAt) / 1000,
	);

	if (durationSecs < 1) {
		return null;
	}

	return {
		id: session.segmentId,
		habitId: session.habitId,
		startedAt: session.segmentStartedAt,
		endedAt,
		durationSecs,
	};
}

function appendSegment(segments: FocusSegment[], segment: FocusSegment | null) {
	if (!segment || segments.some((current) => current.id === segment.id)) {
		return segments;
	}

	return [...segments, segment];
}

export function getSessionElapsedMs(session: FocusSession, now = Date.now()) {
	return session.segmentStartedAt !== null
		? Math.max(0, now - session.segmentStartedAt)
		: session.pausedElapsedMs;
}

export const useFocusSessionStore = create<FocusSessionState>((set, get) => ({
	session: null,
	pendingSegments: [],
	saveError: null,

	start: (habit, now = Date.now()) => {
		const current = get().session;
		let pendingSegments = get().pendingSegments;

		if (current?.segmentStartedAt != null) {
			pendingSegments = appendSegment(
				pendingSegments,
				finalizeSegment(current, now),
			);
		}

		set({
			session: {
				habitId: habit.id,
				habitName: habit.name,
				segmentId: createSegmentId(),
				segmentStartedAt: now,
				pausedElapsedMs: 0,
			},
			pendingSegments,
			saveError: null,
		});
	},

	toggleHabit: (habit, now = Date.now()) => {
		const current = get().session;

		if (current?.habitId === habit.id) {
			if (current.segmentStartedAt !== null) {
				get().pause(now);
			} else {
				get().resume(now);
			}
			return;
		}

		get().start(habit, now);
	},

	pause: (now = Date.now()) => {
		const current = get().session;

		if (!current || current.segmentStartedAt === null) {
			return null;
		}

		const segment = finalizeSegment(current, now);

		set({
			session: {
				...current,
				segmentStartedAt: null,
				pausedElapsedMs: Math.max(0, now - current.segmentStartedAt),
			},
			pendingSegments: appendSegment(get().pendingSegments, segment),
			saveError: null,
		});

		return segment;
	},

	resume: (now = Date.now()) => {
		const current = get().session;

		if (!current || current.segmentStartedAt !== null) {
			return;
		}

		set({
			session: {
				...current,
				segmentId: createSegmentId(),
				segmentStartedAt: now,
				pausedElapsedMs: 0,
			},
			saveError: null,
		});
	},

	close: (now = Date.now()) => {
		const current = get().session;

		if (!current) {
			return null;
		}

		const segment =
			current.segmentStartedAt !== null ? finalizeSegment(current, now) : null;

		set({
			session: null,
			pendingSegments: appendSegment(get().pendingSegments, segment),
			saveError: null,
		});

		return segment;
	},

	applyNativePause: (payload) => {
		set({
			session: {
				habitId: payload.habitId,
				habitName: payload.habitName,
				segmentId: payload.segmentId,
				segmentStartedAt: null,
				pausedElapsedMs: Math.max(0, payload.elapsedMs),
			},
			pendingSegments: appendSegment(get().pendingSegments, payload.segment),
			saveError: null,
		});
	},

	applyNativeResume: (payload) => {
		set({
			session: {
				habitId: payload.habitId,
				habitName: payload.habitName,
				segmentId: payload.segmentId,
				segmentStartedAt: payload.resumedAt,
				pausedElapsedMs: 0,
			},
			saveError: null,
		});
	},

	applyNativeClose: (payload) => {
		set({
			session: null,
			pendingSegments: appendSegment(get().pendingSegments, payload.segment),
			saveError: null,
		});
	},

	enqueueSegments: (segments) => {
		if (segments.length === 0) {
			return;
		}

		set((state) => {
			let pendingSegments = state.pendingSegments;

			for (const segment of segments) {
				pendingSegments = appendSegment(pendingSegments, segment);
			}

			return pendingSegments === state.pendingSegments
				? state
				: { pendingSegments };
		});
	},

	ackSegment: (id) => {
		set((state) => ({
			pendingSegments: state.pendingSegments.filter(
				(segment) => segment.id !== id,
			),
		}));
	},

	setSaveError: (saveError) => {
		set({ saveError });
	},

	restore: (session) => {
		set({ session });
	},

	reset: () => {
		set({
			session: null,
			pendingSegments: [],
			saveError: null,
		});
	},
}));
