import { useAppTheme } from "@/components/app-theme-provider";
import { useCreateEntry } from "@/hooks/entries/useCreateEntry";
import { authClient } from "@/lib/auth";
import { getFocusOverlayTheme } from "@/lib/focus-overlay-theme";
import { MosaicOverlay, type NativeFocusSession } from "@/lib/mosaic-overlay";
import { ApiError, getErrorMessage } from "@/services/api/client";
import {
	type FocusSession,
	useFocusSessionStore,
} from "@/stores/focus-session-store";
import { usePathname } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	AppState,
	PermissionsAndroid,
	Platform,
	StyleSheet,
	View,
} from "react-native";
import { FocusOverlay } from "./focus-overlay";
import { OverlayPermissionBanner } from "./overlay-permission-banner";

function toNativeSession(session: FocusSession): NativeFocusSession {
	return {
		habitId: session.habitId,
		habitName: session.habitName,
		segmentId: session.segmentId,
		segmentStartedAt: session.segmentStartedAt,
		pausedElapsedMs: session.pausedElapsedMs,
	};
}

function fromNativeSession(session: NativeFocusSession): FocusSession {
	return {
		habitId: session.habitId,
		habitName: session.habitName,
		segmentId: session.segmentId,
		segmentStartedAt: session.segmentStartedAt,
		pausedElapsedMs: session.pausedElapsedMs,
	};
}

function isHabitDetailPath(pathname: string, habitId: string) {
	const match = pathname.match(/^\/habits\/([^/]+)\/?$/);
	return match?.[1] === habitId;
}

function isPermanentSaveError(error: unknown) {
	if (!(error instanceof ApiError)) {
		return false;
	}

	const status = error.statusCode;

	return (
		status >= 400 &&
		status < 500 &&
		status !== 401 &&
		status !== 408 &&
		status !== 429
	);
}

export function FocusOverlayProvider() {
	const { isDark } = useAppTheme();
	const theme = useMemo(() => getFocusOverlayTheme(isDark), [isDark]);
	const themeRef = useRef(theme);

	const pathname = usePathname();
	const {
		data: authSession,
		isPending: authPending,
		isRefetching: authRefetching,
		error: authError,
	} = authClient.useSession();
	const isAuthenticated = Boolean(authSession);
	const authUnavailable =
		authPending ||
		authRefetching ||
		(authError !== null && authError.status !== 401);

	const session = useFocusSessionStore((state) => state.session);
	const pendingSegments = useFocusSessionStore(
		(state) => state.pendingSegments,
	);
	const saveError = useFocusSessionStore((state) => state.saveError);
	const { mutateAsync: createEntryAsync } = useCreateEntry();

	const [appState, setAppState] = useState(AppState.currentState);
	const [canDrawOverlays, setCanDrawOverlays] = useState<boolean | null>(() =>
		MosaicOverlay ? MosaicOverlay.canDrawOverlays() : null,
	);
	const [dismissedHabitId, setDismissedHabitId] = useState<string | null>(null);
	const [retryNonce, setRetryNonce] = useState(0);

	const previousSessionRef = useRef<FocusSession | null>(null);
	const lastNativeVisibleRef = useRef<boolean | null>(null);
	const inFlightRef = useRef<string | null>(null);
	const requestedNotificationsRef = useRef(false);

	const isActiveHabitDetail = session
		? isHabitDetailPath(pathname, session.habitId)
		: false;

	const refreshOverlayPermission = useCallback(() => {
		if (!MosaicOverlay) {
			setCanDrawOverlays(null);
			return;
		}

		setCanDrawOverlays(MosaicOverlay.canDrawOverlays());
	}, []);

	useEffect(() => {
		if (Platform.OS !== "android" || !MosaicOverlay) {
			return;
		}

		const store = useFocusSessionStore.getState();
		const persisted = MosaicOverlay.getPersistedSession();
		const current = store.session;

		if (persisted) {
			if (
				!current ||
				current.habitId !== persisted.habitId ||
				current.segmentId !== persisted.segmentId ||
				current.segmentStartedAt !== persisted.segmentStartedAt ||
				current.pausedElapsedMs !== persisted.pausedElapsedMs
			) {
				store.restore(fromNativeSession(persisted));
			}
		} else if (current) {
			// The native service owns the session while the app runs. If it has
			// no session on mount, the task was removed (or the native close
			// already finalized the segment). Never resurrect a JS session left
			// over from the destroyed activity.
			store.restore(null);
		}

		const nativePending = MosaicOverlay.getPendingSegments();

		if (nativePending.length > 0) {
			store.enqueueSegments(nativePending);
		}
	}, []);

	useEffect(() => {
		themeRef.current = theme;
	}, [theme]);

	useEffect(() => {
		if (!MosaicOverlay) {
			return;
		}

		const subscription = MosaicOverlay.addListener(
			"onOverlayAction",
			(payload) => {
				const store = useFocusSessionStore.getState();

				if (payload.action === "pause") {
					store.applyNativePause({
						habitId: payload.habitId,
						habitName: payload.habitName,
						segmentId: payload.segmentId,
						segment: payload.segment,
						elapsedMs: payload.elapsedMs,
					});
					return;
				}

				if (payload.action === "resume") {
					store.applyNativeResume({
						habitId: payload.habitId,
						habitName: payload.habitName,
						segmentId: payload.segmentId,
						resumedAt: payload.resumedAt,
					});
					return;
				}

				store.applyNativeClose({ segment: payload.segment });
			},
		);

		return () => subscription.remove();
	}, []);

	useEffect(() => {
		const subscription = AppState.addEventListener("change", (next) => {
			setAppState(next);

			if (next !== "active") {
				return;
			}

			// Foregrounding can happen after the native overlay hid itself
			// (for example when the user tapped "Open") or after the service
			// restarted. Force the visibility effect to resend the current
			// desired state instead of trusting the previous native value.
			lastNativeVisibleRef.current = null;
			setRetryNonce((value) => value + 1);
			refreshOverlayPermission();

			if (!MosaicOverlay) {
				return;
			}

			const persisted = MosaicOverlay.getPersistedSession();
			const current = useFocusSessionStore.getState().session;

			if (!persisted) {
				if (current) {
					useFocusSessionStore.getState().restore(null);
				}
			} else if (
				!current ||
				current.habitId !== persisted.habitId ||
				current.segmentId !== persisted.segmentId ||
				current.segmentStartedAt !== persisted.segmentStartedAt ||
				current.pausedElapsedMs !== persisted.pausedElapsedMs
			) {
				useFocusSessionStore.getState().restore(fromNativeSession(persisted));
			}

			const nativePending = MosaicOverlay.getPendingSegments();

			if (nativePending.length > 0) {
				useFocusSessionStore.getState().enqueueSegments(nativePending);
			}
		});

		return () => subscription.remove();
	}, [refreshOverlayPermission]);

	useEffect(() => {
		if (
			Platform.OS !== "android" ||
			!session ||
			requestedNotificationsRef.current
		) {
			return;
		}

		requestedNotificationsRef.current = true;

		if (Number(Platform.Version) >= 33) {
			PermissionsAndroid.request(
				PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
			).catch(() => {
				// The clock still runs without notification permission.
			});
		}
	}, [session]);

	useEffect(() => {
		// Do not throw away a restored native session while auth is still
		// hydrating/refetching or because of a transient network failure.
		// A 401 is definitive, so it is allowed to clear the session.
		if (authUnavailable) {
			return;
		}

		if (!isAuthenticated) {
			useFocusSessionStore.getState().reset();
			MosaicOverlay?.stopSession(Date.now(), null);
			MosaicOverlay?.clearPendingSegments();
		}
	}, [authUnavailable, isAuthenticated]);

	useEffect(() => {
		if (!MosaicOverlay) {
			return;
		}

		const previous = previousSessionRef.current;
		previousSessionRef.current = session;

		if (!session) {
			if (previous) {
				MosaicOverlay.stopSession(Date.now(), previous.segmentId);
			}
			return;
		}

		if (!previous || previous.habitId !== session.habitId) {
			// The service starts a new session without carrying over the old
			// overlay visibility. Reset the cache so the visibility effect
			// below sends the correct state for the new session.
			lastNativeVisibleRef.current = null;
			MosaicOverlay.startSession(toNativeSession(session), themeRef.current);
			return;
		}

		MosaicOverlay.updateSession(toNativeSession(session));
	}, [session]);

	useEffect(() => {
		if (!MosaicOverlay || pendingSegments.length === 0) {
			return;
		}

		// Mirror JS-finalized segments into native storage immediately. The
		// API save can then fail or the process can die without losing time.
		MosaicOverlay.enqueueSegments(pendingSegments);
	}, [pendingSegments]);

	useEffect(() => {
		if (!MosaicOverlay) {
			return;
		}

		MosaicOverlay.setTheme(theme);
	}, [theme]);

	useEffect(() => {
		if (!MosaicOverlay) {
			return;
		}

		if (!session) {
			lastNativeVisibleRef.current = null;
			return;
		}

		if (authUnavailable) {
			return;
		}

		const shouldShowNative =
			isAuthenticated &&
			canDrawOverlays === true &&
			(appState !== "active" || !isActiveHabitDetail);

		if (lastNativeVisibleRef.current === shouldShowNative) {
			return;
		}

		lastNativeVisibleRef.current = shouldShowNative;
		MosaicOverlay.setOverlayVisible(shouldShowNative);
	}, [
		appState,
		authUnavailable,
		canDrawOverlays,
		isActiveHabitDetail,
		isAuthenticated,
		session,
	]);

	useEffect(() => {
		// retryNonce is a re-run trigger: it changes on app foreground and on
		// each scheduled retry after a transient save failure.
		void retryNonce;

		if (!isAuthenticated || inFlightRef.current) {
			return;
		}

		const segment = pendingSegments[0];

		if (!segment) {
			return;
		}

		inFlightRef.current = segment.id;

		createEntryAsync({
			habitId: segment.habitId,
			input: { durationSecs: segment.durationSecs },
		})
			.then(() => {
				inFlightRef.current = null;
				useFocusSessionStore.getState().ackSegment(segment.id);
				MosaicOverlay?.ackPendingSegments([segment.id]);
				useFocusSessionStore.getState().setSaveError(null);
			})
			.catch((error) => {
				inFlightRef.current = null;
				useFocusSessionStore.getState().setSaveError(getErrorMessage(error));

				if (isPermanentSaveError(error)) {
					useFocusSessionStore.getState().ackSegment(segment.id);
					MosaicOverlay?.ackPendingSegments([segment.id]);
				}
			});
	}, [createEntryAsync, isAuthenticated, pendingSegments, retryNonce]);

	useEffect(() => {
		if (!isAuthenticated || !saveError || pendingSegments.length === 0) {
			return;
		}

		// retryNonce re-arms the timer after each attempt so transient failures
		// keep retrying every 10 seconds until they succeed or become permanent.
		void retryNonce;

		const timer = setTimeout(() => {
			setRetryNonce((value) => value + 1);
		}, 10_000);

		return () => clearTimeout(timer);
	}, [isAuthenticated, pendingSegments.length, retryNonce, saveError]);

	const showInAppOverlay =
		Boolean(session) &&
		isAuthenticated &&
		appState === "active" &&
		!isActiveHabitDetail &&
		(Platform.OS !== "android" || !MosaicOverlay || canDrawOverlays !== true);
	const permissionDismissed =
		session !== null && dismissedHabitId === session.habitId;
	const showPermissionBanner =
		Platform.OS === "android" &&
		isAuthenticated &&
		Boolean(session) &&
		canDrawOverlays === false &&
		!permissionDismissed &&
		appState === "active";

	return (
		<View
			pointerEvents="box-none"
			style={[StyleSheet.absoluteFill, { zIndex: 100, elevation: 100 }]}
		>
			{showInAppOverlay && session ? <FocusOverlay session={session} /> : null}

			{showPermissionBanner ? (
				<OverlayPermissionBanner
					onEnable={() => MosaicOverlay?.openOverlaySettings()}
					onDismiss={() => setDismissedHabitId(session?.habitId ?? null)}
				/>
			) : null}
		</View>
	);
}
