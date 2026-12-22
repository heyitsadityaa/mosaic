import { siteConfig } from "@content/site";
import { getPosts } from "@/lib/blog";
import { getSiteUrl } from "@/lib/links";

export const dynamic = "force-static";

function escapeXml(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&apos;");
}

function toRfc822(isoDate: string): string {
	return new Date(`${isoDate}T00:00:00Z`).toUTCString();
}

export function GET() {
	const siteUrl = getSiteUrl();
	const posts = getPosts();

	const items = posts
		.map((post) => {
			const link = `${siteUrl}/blog/${post.slug}/`;
			return [
				"    <item>",
				`      <title>${escapeXml(post.title)}</title>`,
				`      <link>${escapeXml(link)}</link>`,
				`      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
				`      <pubDate>${toRfc822(post.date)}</pubDate>`,
				`      <description>${escapeXml(post.description)}</description>`,
				...(post.tags.length > 0
					? post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`)
					: []),
				"    </item>",
			].join("\n");
		})
		.join("\n");

	const lastBuild = posts[0]
		? `    <lastBuildDate>${toRfc822(posts[0].updated ?? posts[0].date)}</lastBuildDate>`
		: "";

	const body = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
		"  <channel>",
		`    <title>${escapeXml(`${siteConfig.name} — The Log`)}</title>`,
		`    <link>${escapeXml(`${siteUrl}/blog/`)}</link>`,
		`    <description>${escapeXml(siteConfig.description)}</description>`,
		"    <language>en</language>",
		`    <atom:link href="${escapeXml(`${siteUrl}/blog/rss.xml`)}" rel="self" type="application/rss+xml" />`,
		...(lastBuild ? [lastBuild] : []),
		...(items ? [items] : []),
		"  </channel>",
		"</rss>",
		"",
	].join("\n");

	return new Response(body, {
		headers: {
			"Content-Type": "application/rss+xml; charset=utf-8",
		},
	});
}
