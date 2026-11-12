import type { TextStyle } from "react-native";

const lightColors = {
	background: "hsl(0 0% 100%)",
	foreground: "hsl(0 0% 0%)",
	card: "hsl(0 0% 96%)",
	cardForeground: "hsl(0 0% 0%)",
	popover: "hsl(0 0% 100%)",
	popoverForeground: "hsl(0 0% 0%)",
	primary: "hsl(0 0% 0%)",
	primaryForeground: "hsl(0 0% 100%)",
	secondary: "hsl(0 0% 96%)",
	secondaryForeground: "hsl(0 0% 0%)",
	muted: "hsl(0 0% 96%)",
	mutedForeground: "hsl(0 0% 42%)",
	accent: "hsl(0 0% 90%)",
	accentForeground: "hsl(0 0% 0%)",
	destructive: "hsl(0 0% 0%)",
	destructiveForeground: "hsl(0 0% 100%)",
	border: "hsl(0 0% 90%)",
	input: "hsl(0 0% 0%)",
	ring: "hsl(0 0% 0%)",
	chart1: "hsl(141 79% 73%)",
	chart2: "hsl(142 71% 46%)",
	chart3: "hsl(142 71% 30%)",
	chart4: "hsl(0 0% 93%)",
	chart5: "hsl(0 0% 0%)",
	scrim: "hsl(0 0% 0%)",
	sidebar: "hsl(0 0% 100%)",
	sidebarForeground: "hsl(0 0% 0%)",
	sidebarPrimary: "hsl(0 0% 0%)",
	sidebarPrimaryForeground: "hsl(0 0% 100%)",
	sidebarAccent: "hsl(0 0% 96%)",
	sidebarAccentForeground: "hsl(0 0% 0%)",
	sidebarBorder: "hsl(0 0% 90%)",
	sidebarRing: "hsl(0 0% 0%)",
} as const;

const darkColors = {
	background: "hsl(0 0% 0%)",
	foreground: "hsl(0 0% 100%)",
	card: "hsl(0 0% 7%)",
	cardForeground: "hsl(0 0% 100%)",
	popover: "hsl(0 0% 7%)",
	popoverForeground: "hsl(0 0% 100%)",
	primary: "hsl(0 0% 100%)",
	primaryForeground: "hsl(0 0% 0%)",
	secondary: "hsl(0 0% 7%)",
	secondaryForeground: "hsl(0 0% 100%)",
	muted: "hsl(0 0% 7%)",
	mutedForeground: "hsl(0 0% 61%)",
	accent: "hsl(0 0% 12%)",
	accentForeground: "hsl(0 0% 100%)",
	destructive: "hsl(0 0% 100%)",
	destructiveForeground: "hsl(0 0% 0%)",
	border: "hsl(0 0% 12%)",
	input: "hsl(0 0% 100%)",
	ring: "hsl(0 0% 100%)",
	chart1: "hsl(141 79% 73%)",
	chart2: "hsl(142 71% 46%)",
	chart3: "hsl(142 71% 30%)",
	chart4: "hsl(0 0% 10%)",
	chart5: "hsl(0 0% 100%)",
	scrim: "hsl(0 0% 0%)",
	sidebar: "hsl(0 0% 0%)",
	sidebarForeground: "hsl(0 0% 100%)",
	sidebarPrimary: "hsl(0 0% 100%)",
	sidebarPrimaryForeground: "hsl(0 0% 0%)",
	sidebarAccent: "hsl(0 0% 7%)",
	sidebarAccentForeground: "hsl(0 0% 100%)",
	sidebarBorder: "hsl(0 0% 12%)",
	sidebarRing: "hsl(0 0% 100%)",
} as const;

export const colors = {
	light: lightColors,
	dark: darkColors,
	brand: {
		avatarRing: "hsl(82 80% 44%)",
	},
} as const;

export type ColorScheme = keyof Pick<typeof colors, "light" | "dark">;
export type ThemeColors = (typeof colors)[ColorScheme];

export const spacing = {
	px: 1,
	half: 2,
	xs: 4,
	sm: 8,
	md: 16,
	lg: 24,
	xl: 32,
	"2xl": 48,
	"3xl": 64,
} as const;

export const typography = {
	body: {
		fontFamily: "Inter-Regular",
		fontSize: 16,
		lineHeight: 24,
	},
	bodySemibold: {
		fontFamily: "Inter-SemiBold",
		fontSize: 16,
		lineHeight: 19.2,
	},
	small: {
		fontFamily: "Inter-Regular",
		fontSize: 14,
		lineHeight: 20,
	},
	caption: {
		fontFamily: "Inter-Regular",
		fontSize: 12,
		lineHeight: 16,
	},
	mono: {
		fontFamily: "JetBrainsMono-Regular",
		fontSize: 12,
		lineHeight: 16,
	},
} as const satisfies Record<string, TextStyle>;

export const fonts = {
	sans: "Inter-Regular",
	sansMedium: "Inter-Medium",
	sansSemibold: "Inter-SemiBold",
	sansBold: "Inter-Bold",
	sansExtraBold: "Inter-ExtraBold",
	mono: "JetBrainsMono-Regular",
	monoMedium: "JetBrainsMono-Medium",
	monoSemibold: "JetBrainsMono-SemiBold",
	monoBold: "JetBrainsMono-Bold",
	monoExtraBold: "JetBrainsMono-ExtraBold",
} as const;

export const radius = {
	none: 0,
	xs: 2,
	cell: 3,
	sm: 4,
	clock: 6,
	card: 12,
	sheet: 20,
	full: 999,
} as const;

export const shadows = {
	none: "0 0 0 0 rgba(0, 0, 0, 0)",
	"2xs": "0 0 0 0 rgba(0, 0, 0, 0)",
	xs: "0 0 0 0 rgba(0, 0, 0, 0)",
	sm: "0 0 0 0 rgba(0, 0, 0, 0), 0 1px 2px -1px rgba(0, 0, 0, 0)",
	md: "0 0 0 0 rgba(0, 0, 0, 0), 0 2px 4px -1px rgba(0, 0, 0, 0)",
	lg: "0 0 0 0 rgba(0, 0, 0, 0), 0 4px 6px -1px rgba(0, 0, 0, 0)",
	xl: "0 0 0 0 rgba(0, 0, 0, 0), 0 8px 10px -1px rgba(0, 0, 0, 0)",
	"2xl": "0 0 0 0 rgba(0, 0, 0, 0)",
} as const;

export const opacity = {
	faint: 0.08,
	dim: 0.4,
	scrim: 0.6,
} as const;

export const motion = {
	fast: 150,
	base: 250,
	slow: 400,
} as const;

export const theme = {
	colors,
	spacing,
	typography,
	fonts,
	radius,
	shadows,
	opacity,
	motion,
} as const;

export default theme;
