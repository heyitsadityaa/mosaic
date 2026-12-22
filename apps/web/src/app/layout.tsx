import { Footer } from "@/components/layout/Footer";
import { Nav } from "@/components/layout/Nav";
import { Reveal } from "@/components/layout/Reveal";
import { hasPosts } from "@/lib/blog";
import { getSiteUrl } from "@/lib/links";
import {
	buildOpenGraph,
	buildTwitter,
	SITE_DESCRIPTION,
	SITE_TITLE_DEFAULT,
} from "@/lib/seo";
import { siteConfig } from "@content/site";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
	subsets: ["latin"],
	variable: "--font-inter",
	display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
	subsets: ["latin"],
	variable: "--font-jetbrains",
	display: "swap",
	weight: ["700", "800"],
});

export const metadata: Metadata = {
	metadataBase: new URL(getSiteUrl()),
	title: {
		default: SITE_TITLE_DEFAULT,
		template: `%s — ${siteConfig.name}`,
	},
	description: SITE_DESCRIPTION,
	applicationName: siteConfig.name,
	openGraph: buildOpenGraph({
		title: SITE_TITLE_DEFAULT,
		description: SITE_DESCRIPTION,
	}),
	twitter: buildTwitter({
		title: SITE_TITLE_DEFAULT,
		description: SITE_DESCRIPTION,
	}),
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const hasBlog = hasPosts();

	return (
		<html
			lang="en"
			className={`${inter.variable} ${jetbrainsMono.variable} scroll-pt-nav scroll-smooth bg-ground motion-reduce:scroll-auto`}
			suppressHydrationWarning
		>
			<body className="min-h-screen overflow-x-clip bg-ground font-sans text-body font-normal text-ink antialiased [text-rendering:optimizeLegibility]">
				<div id="top" aria-hidden="true" />
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: constant inline script, no user input; sets the theme and progressive-enhancement flag before paint.
					dangerouslySetInnerHTML={{
						__html:
							"(function(){var r=document.documentElement;r.classList.add('js');var p='system';try{var s=localStorage.getItem('mosaic-theme');if(s==='light'||s==='dark'||s==='system')p=s;}catch(e){}var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);r.dataset.themePreference=p;r.dataset.theme=d?'dark':'light';})();",
					}}
				/>
				<a
					href="#main-content"
					className="fixed top-2 left-2 z-[200] -translate-y-[200%] bg-ink px-4 py-3 text-[11px] font-bold tracking-[0.12em] text-ground uppercase focus:translate-y-0"
				>
					Skip to content
				</a>
				<Nav hasBlog={hasBlog} />
				{children}
				<Footer hasBlog={hasBlog} />
				<Reveal />
			</body>
		</html>
	);
}
