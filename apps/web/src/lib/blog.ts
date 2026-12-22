import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type BlogPostMeta = {
	slug: string;
	title: string;
	description: string;
	/** ISO date, YYYY-MM-DD. */
	date: string;
	updated?: string;
	tags: string[];
	draft: boolean;
	/** Optional absolute URL that overrides the default post canonical. */
	canonical?: string;
	readingMinutes: number;
};

export type BlogPost = BlogPostMeta & {
	content: string;
};

const BLOG_DIR = path.join(process.cwd(), "content", "blog");
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function normalizeDate(value: unknown, file: string, field: string): string {
	const date = value instanceof Date ? value.toISOString().slice(0, 10) : String(value ?? "").trim();
	if (!DATE_PATTERN.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
		throw new Error(`[blog] ${file}: "${field}" must be a YYYY-MM-DD date.`);
	}
	return date;
}

function estimateReadingMinutes(content: string): number {
	const plain = content
		.replace(/```[\s\S]*?```/g, " ")
		.replace(/`[^`]*`/g, " ")
		.replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/<[^>]+>/g, " ")
		.replace(/[#>*_~\-|]/g, " ");
	const words = plain.split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.ceil(words / 200));
}

function readPostFile(file: string): BlogPost {
	const slug = file.replace(/\.mdx$/, "");
	if (!SLUG_PATTERN.test(slug)) {
		throw new Error(
			`[blog] ${file}: file name must be lowercase letters, numbers and dashes (e.g. "why-mosaic.mdx").`,
		);
	}

	const source = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
	const { data, content } = matter(source);

	const title = String(data.title ?? "").trim();
	const description = String(data.description ?? "").trim();
	if (!title) throw new Error(`[blog] ${file}: missing "title".`);
	if (!description) throw new Error(`[blog] ${file}: missing "description".`);

	const date = normalizeDate(data.date, file, "date");
	const updated = data.updated ? normalizeDate(data.updated, file, "updated") : undefined;

	const tags = Array.isArray(data.tags)
		? data.tags.map((tag) => String(tag).trim()).filter(Boolean)
		: [];

	const rawCanonical = String(data.canonical ?? "").trim();
	const canonical =
		rawCanonical && /^https?:\/\//.test(rawCanonical) ? rawCanonical : undefined;

	return {
		slug,
		title,
		description,
		date,
		updated,
		tags,
		draft: data.draft === true,
		canonical,
		readingMinutes: estimateReadingMinutes(content),
		content: content.trim(),
	};
}

function readAllPosts(): BlogPost[] {
	if (!fs.existsSync(BLOG_DIR)) return [];
	return fs
		.readdirSync(BLOG_DIR)
		.filter((file) => file.endsWith(".mdx"))
		.map(readPostFile)
		.sort((a, b) => {
			if (a.date !== b.date) return a.date < b.date ? 1 : -1;
			return a.title.localeCompare(b.title);
		});
}

/**
 * Posts visible in the current environment: drafts show up in local dev so
 * they can be previewed, and are excluded from production builds and RSS.
 */
export function getPosts(): BlogPost[] {
	const includeDrafts = process.env.NODE_ENV !== "production";
	return readAllPosts().filter((post) => includeDrafts || !post.draft);
}

export function getPostBySlug(slug: string): BlogPost | null {
	return getPosts().find((post) => post.slug === slug) ?? null;
}

export function hasPosts(): boolean {
	return getPosts().length > 0;
}

export function formatPostDate(isoDate: string): string {
	return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric",
		timeZone: "UTC",
	});
}
