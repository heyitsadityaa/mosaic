import { siteConfig } from "@content/site";

const clean = (value: string | undefined) => (value ?? "").trim();

const raw = siteConfig.links;

export const siteLinks = {
	github: clean(raw.github),
	download: clean(raw.download),
	playStore: clean(raw.playStore),
	appStore: clean(raw.appStore),
	productHunt: clean(raw.productHunt),
	signIn: clean(raw.signIn),
	privacy: clean(raw.privacy),
	terms: clean(raw.terms),
} as const;

export type ExternalLink = {
	label: string;
	href: string;
};

export type Cta = {
	label: string;
	href: string;
	external: boolean;
};

/** Primary conversion: app download when configured, otherwise GitHub, otherwise nothing. */
export function getPrimaryCta(): Cta | null {
	const downloadHref =
		siteLinks.download || siteLinks.playStore || siteLinks.appStore;
	if (downloadHref) {
		return { label: "GET THE APP", href: downloadHref, external: true };
	}
	if (siteLinks.github) {
		return { label: "STAR ON GITHUB ↗", href: siteLinks.github, external: true };
	}
	return null;
}

/** Secondary conversion: star the source repository when configured. */
export function getStarCta(): Cta | null {
	if (!siteLinks.github) return null;
	return { label: "STAR US ↗", href: siteLinks.github, external: true };
}

export function getPlatformLabel(): string {
	const platforms = new Set<string>(siteConfig.platforms);
	if (siteLinks.appStore) platforms.add("iOS");
	if (siteLinks.playStore) platforms.add("Android");
	return ["iOS", "Android"].filter((p) => platforms.has(p)).join(" & ");
}

/** Never claims a platform or login method that is not configured. */
export function getFinePrint(separator = "·"): string {
	const platform = getPlatformLabel();
	return platform
		? `GOOGLE SIGN-IN ONLY ${separator} ${platform}`
		: "GOOGLE SIGN-IN ONLY";
}

/** Secondary links shown in the CTA and footer, only when configured. */
export function getStoreLinks({
	includeDownload = true,
}: {
	includeDownload?: boolean;
} = {}): ExternalLink[] {
	const out: ExternalLink[] = [];
	if (siteLinks.playStore) out.push({ label: "PLAY STORE", href: siteLinks.playStore });
	if (siteLinks.appStore) out.push({ label: "APP STORE", href: siteLinks.appStore });
	if (includeDownload && siteLinks.download) {
		out.push({ label: "DIRECT DOWNLOAD", href: siteLinks.download });
	}
	if (siteLinks.productHunt) out.push({ label: "PRODUCT HUNT", href: siteLinks.productHunt });
	return out;
}

export function getLegalLinks(): ExternalLink[] {
	const out: ExternalLink[] = [];
	if (siteLinks.privacy) out.push({ label: "Privacy", href: siteLinks.privacy });
	if (siteLinks.terms) out.push({ label: "Terms", href: siteLinks.terms });
	return out;
}

export function isExternalHref(href: string): boolean {
	return /^(https?:)?\/\//.test(href) || href.startsWith("mailto:");
}

export function getSiteUrl(): string {
	const value = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
	return value.replace(/\/+$/, "");
}
