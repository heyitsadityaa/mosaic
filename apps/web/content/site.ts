/**
 * Single source of truth for everything the site links out to.
 *
 * Leave a field as an empty string and every surface that references it
 * (nav, mobile menu, hero, CTA, footer, legal links, metadata) hides it
 * automatically. Add a URL and the link appears on the next build.
 */
export type SiteConfig = {
	name: string;
	tagline: string;
	description: string;
	links: {
		/** Public source repository. */
		github: string;
		/** Generic download destination (APK, GitHub Releases, zip, ...). */
		download: string;
		/** Google Play listing. */
		playStore: string;
		/** App Store listing. */
		appStore: string;
		/** Product Hunt launch page. */
		productHunt: string;
		/** Web sign-in destination. Hidden while empty. */
		signIn: string;
		/** Privacy policy URL. Hidden while empty. */
		privacy: string;
		/** Terms of service URL. Hidden while empty. */
		terms: string;
	};
	/**
	 * Launch platforms shown in the fine print. Leave empty to infer them
	 * from whichever store links are configured.
	 */
	platforms: ReadonlyArray<"iOS" | "Android">;
};

export const siteConfig: SiteConfig = {
	name: "Mosaic",
	tagline: "A quiet record of the work.",
	description:
		"A monochrome habit tracker for people who count quietly. Start a timer, keep a record, and let the grid show the truth.",
	links: {
		github: "https://github.com/heyitsadityaa/mosaic",
		download: "https://github.com/heyitsadityaa/mosaic/releases/latest",
		playStore: "",
		appStore: "",
		productHunt: "",
		signIn: "",
		privacy: "",
		terms: "",
	},
	platforms: [],
};
