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
	/** Epoch milliseconds when the running segment began. */
	startedAt: number;
};

export type HabitRef = {
	id: string;
	name: string;
};

export type NativeStopPayload = {
	segment: FocusSegment | null;
};

type FocusSessionState = {
	session: FocusSession | null;
	pendingSegments: FocusSegment[];
	saveError: string | null;
	/** Bumped by the UI to retry a failed save immediately. */
	saveRetryNonce: number;
	start: (habit: HabitRef, now?: number) => void;
	toggleSession: (habit: HabitRef, now?: number) => void;
	stop: (now?: number) => FocusSegment | null;
	applyNativeStop: (payload: NativeStopPayload) => void;
	enqueueSegments: (segments: FocusSegment[]) => void;
	ackSegment: (id: string) => void;
	setSaveError: (message: string | null) => void;
	retrySave: () => void;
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
	const durationSecs = Math.floor(
		Math.max(0, endedAt - session.startedAt) / 1000,
	);

	if (durationSecs < 1) {
		return null;
	}

	return {
		id: session.segmentId,
		habitId: session.habitId,
		startedAt: session.startedAt,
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
	return Math.max(0, now - session.startedAt);
}

export const useFocusSessionStore = create<FocusSessionState>((set, get) => ({
	session: null,
	pendingSegments: [],
	saveError: null,
	saveRetryNonce: 0,

	start: (habit, now = Date.now()) => {
		const current = get().session;
		let pendingSegments = get().pendingSegments;

		if (current) {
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
				startedAt: now,
			},
			pendingSegments,
			saveError: null,
		});
	},

	toggleSession: (habit, now = Date.now()) => {
		const current = get().session;

		if (current?.habitId === habit.id) {
			get().stop(now);
			return;
		}

		get().start(habit, now);
	},

	stop: (now = Date.now()) => {
		const current = get().session;

		if (!current) {
			return null;
		}

		const segment = finalizeSegment(current, now);

		set({
			session: null,
			pendingSegments: appendSegment(get().pendingSegments, segment),
			saveError: null,
		});

		return segment;
	},

	applyNativeStop: (payload) => {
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

	retrySave: () => {
		set((state) => ({
			saveError: null,
			saveRetryNonce: state.saveRetryNonce + 1,
		}));
	},

	restore: (session) => {
		set({ session });
	},

	reset: () => {
		set({
			session: null,
			pendingSegments: [],
			saveError: null,
			saveRetryNonce: 0,
		});
	},
}));
