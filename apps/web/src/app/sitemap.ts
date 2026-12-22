import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { getSiteUrl } from "@/lib/links";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
	const siteUrl = getSiteUrl();
	const posts = getPosts();

	const entries: MetadataRoute.Sitemap = [
		{
			url: `${siteUrl}/`,
		},
	];

	if (posts.length > 0) {
		entries.push({ url: `${siteUrl}/blog/` });
		for (const post of posts) {
			entries.push({
				url: `${siteUrl}/blog/${post.slug}/`,
				lastModified: post.updated ?? post.date,
			});
		}
	}

	return entries;
}
