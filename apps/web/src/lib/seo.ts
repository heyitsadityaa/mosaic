import type { Metadata } from "next";
import { siteConfig } from "@content/site";

export const SITE_TITLE_DEFAULT = "MOSAIC — A quiet record of the work.";
export const SITE_DESCRIPTION = siteConfig.description;

/** Static 1200×630 share image in /public. */
export const OG_IMAGE = {
	url: "/og.png",
	width: 1200,
	height: 630,
	alt: "MOSAIC — FOCUS, IN CELLS. A monochrome habit tracker for people who count quietly.",
} as const;

type OpenGraphInput = {
	title: string;
	description: string;
	url?: string;
	article?: {
		publishedTime: string;
		modifiedTime: string;
		tags: string[];
	};
};

type SocialInput = {
	title: string;
	description: string;
};

/** Open Graph metadata with the shared site defaults filled in on every page. */
export function buildOpenGraph({
	title,
	description,
	url,
	article,
}: OpenGraphInput): NonNullable<Metadata["openGraph"]> {
	return {
		type: article ? "article" : "website",
		siteName: siteConfig.name,
		locale: "en_US",
		title,
		description,
		...(url ? { url } : {}),
		...(article ?? {}),
		images: [OG_IMAGE],
	};
}

export function buildTwitter({
	title,
	description,
}: SocialInput): NonNullable<Metadata["twitter"]> {
	return {
		card: "summary_large_image",
		title,
		description,
		images: [OG_IMAGE],
	};
}
