import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
	type ReactNode,
} from "react";
import { useColorScheme as useNativeWindColorScheme } from "nativewind";

export type ThemePreference = "light" | "dark" | "system";

type AppTheme = {
	preference: ThemePreference;
	scheme: "light" | "dark";
	isDark: boolean;
	setPreference: (next: ThemePreference) => void;
};

const AppThemeContext = createContext<AppTheme | null>(null);

export function AppThemeProvider({ children }: { children: ReactNode }) {
	const [preference, setPreferenceState] =
		useState<ThemePreference>("system");
	const { colorScheme: resolved, setColorScheme } =
		useNativeWindColorScheme();
	const scheme: "light" | "dark" =
		resolved === "dark" ? "dark" : "light";

	const setPreference = useCallback((next: ThemePreference) => {
		setPreferenceState(next);
		setColorScheme(next);
	}, [setColorScheme]);

	const value = useMemo(
		() => ({
			preference,
			scheme,
			isDark: scheme === "dark",
			setPreference,
		}),
		[preference, scheme, setPreference],
	);

	return (
		<AppThemeContext.Provider value={value}>
			{children}
		</AppThemeContext.Provider>
	);
}

export function useAppTheme() {
	const value = useContext(AppThemeContext);
	if (!value) {
		throw new Error("useAppTheme must be used inside AppThemeProvider");
	}
	return value;
}
