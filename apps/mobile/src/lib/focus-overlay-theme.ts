export type FocusOverlayTheme = {
	background: string;
	foreground: string;
	mutedForeground: string;
	border: string;
	accent: string;
	accentForeground: string;
};

const lightTheme: FocusOverlayTheme = {
	background: "#f5f5f5",
	foreground: "#000000",
	mutedForeground: "#6b6b6b",
	border: "#e5e5e5",
	accent: "#000000",
	accentForeground: "#ffffff",
};

const darkTheme: FocusOverlayTheme = {
	background: "#121212",
	foreground: "#ffffff",
	mutedForeground: "#9c9c9c",
	border: "#1f1f1f",
	accent: "#ffffff",
	accentForeground: "#000000",
};

export function getFocusOverlayTheme(isDark: boolean): FocusOverlayTheme {
	return isDark ? darkTheme : lightTheme;
}
