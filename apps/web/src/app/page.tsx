import type { Metadata } from "next";
import { siteConfig } from "@content/site";
import {
	getPlatformLabel,
	getSiteUrl,
	siteLinks,
} from "@/lib/links";
import {
	buildOpenGraph,
	buildTwitter,
	SITE_DESCRIPTION,
	SITE_TITLE_DEFAULT,
} from "@/lib/seo";
import { AppSection } from "@/components/sections/AppSection";
import { CtaSection } from "@/components/sections/CtaSection";
import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { PrinciplesSection } from "@/components/sections/PrinciplesSection";
import { RecordSection } from "@/components/sections/RecordSection";
import { TheGrid } from "@/components/sections/TheGrid";
import { TimerSection } from "@/components/sections/TimerSection";

export const metadata: Metadata = {
	alternates: { canonical: "/" },
	openGraph: buildOpenGraph({
		title: SITE_TITLE_DEFAULT,
		description: SITE_DESCRIPTION,
		url: "/",
	}),
	twitter: buildTwitter({
		title: SITE_TITLE_DEFAULT,
		description: SITE_DESCRIPTION,
	}),
};

export default function HomePage() {
	const siteUrl = getSiteUrl();
	const platform = getPlatformLabel().replace(" & ", ", ");
	const jsonLd: Record<string, string> = {
		"@context": "https://schema.org",
		"@type": "SoftwareApplication",
		name: siteConfig.name,
		description: siteConfig.description,
		url: `${siteUrl}/`,
		applicationCategory: "ProductivityApplication",
	};
	if (platform) jsonLd.operatingSystem = platform;
	if (siteLinks.github) jsonLd.sameAs = siteLinks.github;

	return (
		<>
			<main id="main-content">
				<Hero />
				<Manifesto />
				<TheGrid />
				<TimerSection />
				<RecordSection />
				<PrinciplesSection />
				<AppSection />
				<CtaSection />
			</main>
			<script
				type="application/ld+json"
				// biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is built from trusted site config only and escapes "<".
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
				}}
			/>
		</>
	);
}
