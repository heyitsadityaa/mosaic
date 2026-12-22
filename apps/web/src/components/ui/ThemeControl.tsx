"use client";

import { useEffect, useSyncExternalStore } from "react";

export type ThemePreference = "light" | "dark" | "system";

const STORAGE_KEY = "mosaic-theme";

const OPTIONS = [
	{
		value: "light",
		label: "LIGHT",
		activeClass:
			"pref-light:bg-ink pref-light:text-ground pref-light:hover:bg-ink pref-light:hover:text-ground",
	},
	{
		value: "dark",
		label: "DARK",
		activeClass:
			"pref-dark:bg-ink pref-dark:text-ground pref-dark:hover:bg-ink pref-dark:hover:text-ground",
	},
	{
		value: "system",
		label: "SYSTEM",
		activeClass:
			"pref-system:bg-ink pref-system:text-ground pref-system:hover:bg-ink pref-system:hover:text-ground",
	},
] as const;

function isPreference(value: unknown): value is ThemePreference {
	return value === "light" || value === "dark" || value === "system";
}

const listeners = new Set<() => void>();

function emit(): void {
	for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

function readPreference(): ThemePreference {
	if (typeof document === "undefined") return "system";
	const value = document.documentElement.dataset.themePreference;
	return isPreference(value) ? value : "system";
}

function resolveTheme(preference: ThemePreference): "light" | "dark" {
	if (preference !== "system") return preference;
	return window.matchMedia("(prefers-color-scheme: dark)").matches
		? "dark"
		: "light";
}

function applyTheme(preference: ThemePreference): void {
	const root = document.documentElement;
	root.dataset.themePreference = preference;
	root.dataset.theme = resolveTheme(preference);
}

function setPreference(preference: ThemePreference): void {
	applyTheme(preference);
	try {
		localStorage.setItem(STORAGE_KEY, preference);
	} catch {
		// Storage can be unavailable in private or restricted contexts.
	}
	emit();
}

type ThemeControlProps = {
	className?: string;
	fullWidth?: boolean;
};

export function ThemeControl({
	className = "",
	fullWidth = false,
}: ThemeControlProps) {
	// getServerSnapshot returns "system", matching the server HTML; the
	// pre-hydration inline script has already applied the stored theme.
	const preference = useSyncExternalStore(
		subscribe,
		readPreference,
		() => "system" as const,
	);

	useEffect(() => {
		const media = window.matchMedia("(prefers-color-scheme: dark)");

		const handleSystemChange = () => {
			applyTheme(readPreference());
		};

		const handleStorage = (event: StorageEvent) => {
			if (event.key !== null && event.key !== STORAGE_KEY) return;
			const next = isPreference(event.newValue) ? event.newValue : "system";
			applyTheme(next);
			emit();
		};

		media.addEventListener("change", handleSystemChange);
		window.addEventListener("storage", handleStorage);

		if (!document.documentElement.dataset.themePreference) {
			applyTheme("system");
		}

		return () => {
			media.removeEventListener("change", handleSystemChange);
			window.removeEventListener("storage", handleStorage);
		};
	}, []);

	const layout = fullWidth
		? "grid w-full grid-cols-3"
		: "inline-grid grid-cols-[repeat(3,minmax(44px,auto))]";

	return (
		<fieldset
			className={`relative m-0 min-w-0 shrink-0 border-0 p-0 after:pointer-events-none after:absolute after:inset-0 after:border after:border-ink after:content-[''] no-js:hidden ${layout} ${className}`.trim()}
			aria-label="Color theme"
		>
			{OPTIONS.map((option) => (
				<button
					key={option.value}
					type="button"
					className={`inline-flex h-11 min-w-11 items-center justify-center border-l border-line bg-transparent px-2 font-sans text-[10px] leading-none font-bold tracking-[0.1em] text-muted uppercase whitespace-nowrap transition-colors duration-[120ms] first:border-l-0 hover:bg-surface hover:text-ink motion-reduce:transition-none ${option.activeClass}`}
					aria-pressed={preference === option.value}
					onClick={() => setPreference(option.value)}
				>
					{option.label}
				</button>
			))}
		</fieldset>
	);
}
