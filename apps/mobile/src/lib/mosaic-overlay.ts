import type { FocusOverlayTheme } from "@/lib/focus-overlay-theme";
import { NativeModule, requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

export type NativeFocusSession = {
	habitId: string;
	habitName: string;
	segmentId: string;
	/** Epoch milliseconds when the running segment began. */
	startedAt: number;
};

export type NativeFocusSegment = {
	id: string;
	habitId: string;
	startedAt: number;
	endedAt: number;
	durationSecs: number;
};

export type OverlayActionPayload = {
	action: "stop";
	segment: NativeFocusSegment | null;
};

type MosaicOverlayEvents = {
	onOverlayAction: (payload: OverlayActionPayload) => void;
};

declare class MosaicOverlayNativeModule extends NativeModule<MosaicOverlayEvents> {
	canDrawOverlays(): boolean;
	openOverlaySettings(): void;
	startSession(session: NativeFocusSession, theme: FocusOverlayTheme): void;
	updateSession(session: NativeFocusSession): void;
	stopSession(now: number, segmentId: string | null): void;
	setOverlayVisible(visible: boolean): void;
	setTheme(theme: FocusOverlayTheme): void;
	getPersistedSession(): NativeFocusSession | null;
	getPendingSegments(): NativeFocusSegment[];
	enqueueSegments(segments: NativeFocusSegment[]): void;
	ackPendingSegments(ids: string[]): void;
	clearPendingSegments(): void;
}

export const MosaicOverlay =
	Platform.OS === "android"
		? requireOptionalNativeModule<MosaicOverlayNativeModule>("MosaicOverlay")
		: null;
