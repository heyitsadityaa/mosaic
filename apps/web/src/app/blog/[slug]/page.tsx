import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { formatPostDate, getPostBySlug, getPosts } from "@/lib/blog";
import { getSiteUrl, siteLinks } from "@/lib/links";
import { buildOpenGraph, buildTwitter } from "@/lib/seo";
import { siteConfig } from "@content/site";

export const dynamicParams = false;

const CAPS_MUTED =
	"font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase";

const FOOTER_LINK =
	"inline-flex min-h-11 items-center font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-ink uppercase underline decoration-transparent decoration-1 underline-offset-4 transition-[text-decoration-color] duration-[120ms] hover:decoration-current focus-visible:decoration-current";

const PROSE = [
	"max-w-[660px] pt-10 text-[16px] leading-[26px] text-ink [overflow-wrap:break-word] md:text-[17px] md:leading-7 xl:text-[18px] xl:leading-[30px]",
	"[&>:first-child]:mt-0",
	"[&_p]:mt-5",
	"[&_h2]:mt-12 [&_h2]:scroll-mt-[calc(var(--nav-h)_+_24px)] [&_h2]:text-[28px] [&_h2]:leading-[1.2] [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] md:[&_h2]:text-[32px]",
	"[&_h3]:mt-9 [&_h3]:scroll-mt-[calc(var(--nav-h)_+_24px)] [&_h3]:text-[22px] [&_h3]:leading-[1.25] [&_h3]:font-semibold [&_h3]:tracking-[-0.02em] md:[&_h3]:text-[24px]",
	"[&_h4]:mt-7 [&_h4]:scroll-mt-[calc(var(--nav-h)_+_24px)] [&_h4]:text-[18px] [&_h4]:leading-[1.3] [&_h4]:font-semibold [&_h4]:tracking-[-0.02em]",
	"[&_strong]:font-semibold",
	"[&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-1 [&_a:hover]:decoration-2",
	"[&_ul]:mt-4 [&_ol]:mt-4 [&_ul]:pl-6 [&_ol]:pl-6 [&_ul]:list-[square] [&_ol]:list-decimal",
	"[&_li]:mt-2 [&_li]:pl-1 [&_li::marker]:text-muted",
	"[&_blockquote]:mt-7 [&_blockquote]:border-l-2 [&_blockquote]:border-ink [&_blockquote]:pl-5 [&_blockquote]:text-[20px] [&_blockquote]:leading-[1.5] [&_blockquote]:tracking-[-0.01em] [&_blockquote]:text-muted",
	"[&_blockquote_p]:mt-0",
	"[&_hr]:my-10 [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-line",
	"[&_code]:bg-surface [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.88em]",
	"[&_pre]:mt-6 [&_pre]:overflow-x-auto [&_pre]:rounded-none [&_pre]:border [&_pre]:border-line [&_pre]:bg-surface [&_pre]:p-5 [&_pre]:font-mono [&_pre]:text-[14px] [&_pre]:leading-[1.6] [&_pre]:[tab-size:2]",
	"[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:[font-size:inherit]",
	"[&_img]:mt-6 [&_img]:h-auto [&_img]:w-full [&_img]:border [&_img]:border-line",
	"[&_figure]:mt-6",
	"[&_figcaption]:mt-2 [&_figcaption]:text-[13px] [&_figcaption]:leading-[1.5] [&_figcaption]:text-muted",
	"[&_table]:mt-6 [&_table]:w-full [&_table]:border-collapse [&_table]:text-[15px] [&_table]:leading-[1.5]",
	"[&_th]:border-y [&_th]:border-line [&_th]:px-3 [&_th]:py-2.5 [&_th]:text-left [&_th]:align-top [&_th]:font-semibold",
	"[&_td]:border-b [&_td]:border-line [&_td]:px-3 [&_td]:py-2.5 [&_td]:text-left [&_td]:align-top",
].join(" ");

/**
 * "output: export" requires at least one param even when no post is
 * published yet. The placeholder resolves to notFound(). It is never linked,
 * listed in the sitemap, or included in the RSS feed.
 */
export function generateStaticParams() {
	const posts = getPosts();
	if (posts.length === 0) return [{ slug: "__no-posts__" }];
	return posts.map((post) => ({ slug: post.slug }));
}

type PostPageProps = {
	params: Promise<{ slug: string }>;
};

export async function generateMetadata({
	params,
}: PostPageProps): Promise<Metadata> {
	const { slug } = await params;
	const post = getPostBySlug(slug);
	if (!post) return {};

	const siteUrl = getSiteUrl();
	const canonical = post.canonical ?? `${siteUrl}/blog/${post.slug}/`;
	const ogTitle = `${post.title} — ${siteConfig.name}`;

	return {
		title: post.title,
		description: post.description,
		alternates: {
			canonical,
			types: { "application/rss+xml": "/blog/rss.xml" },
		},
		openGraph: buildOpenGraph({
			title: ogTitle,
			description: post.description,
			url: `/blog/${post.slug}/`,
			article: {
				publishedTime: post.date,
				modifiedTime: post.updated ?? post.date,
				tags: post.tags,
			},
		}),
		twitter: buildTwitter({
			title: ogTitle,
			description: post.description,
		}),
	};
}

export default async function BlogPostPage({ params }: PostPageProps) {
	const { slug } = await params;
	const post = getPostBySlug(slug);
	if (!post) notFound();

	const content = await MDXRemote({
		source: post.content,
		options: {
			mdxOptions: {
				remarkPlugins: [remarkGfm],
				rehypePlugins: [rehypeSlug],
			},
		},
	});

	return (
		<main
			id="main-content"
			className="pt-12 pb-[72px] md:pt-16 md:pb-24 xl:pt-20 xl:pb-[120px]"
		>
			<div className="mx-auto flex w-full max-w-content justify-center px-gutter">
				<article className="w-full max-w-[720px] min-w-0">
					<header className="border-b border-line pb-10">
						<Link
							href="/blog/"
							className="inline-flex min-h-11 items-center font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase underline decoration-transparent decoration-1 underline-offset-4 transition-[color,text-decoration-color] duration-[120ms] hover:text-ink hover:decoration-current focus-visible:text-ink focus-visible:decoration-current"
						>
							← THE LOG
						</Link>
						<div className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
							<span className={CAPS_MUTED}>{formatPostDate(post.date)}</span>
							{post.updated && post.updated !== post.date ? (
								<span className={CAPS_MUTED}>
									UPDATED {formatPostDate(post.updated)}
								</span>
							) : null}
							<span className={CAPS_MUTED}>{post.readingMinutes} MIN READ</span>
						</div>
						<h1 className="mt-6 text-[40px] leading-[44px] font-bold tracking-[-0.04em] text-balance md:text-[56px] md:leading-[60px] xl:text-[64px] xl:leading-[68px]">
							{post.title}
						</h1>
						<p className="mt-5 max-w-[620px] text-lead text-muted">
							{post.description}
						</p>
						{post.tags.length > 0 ? (
							<ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
								{post.tags.map((tag) => (
									<li key={tag} className={CAPS_MUTED}>
										{tag}
									</li>
								))}
							</ul>
						) : null}
					</header>

					<div className={PROSE}>{content}</div>

					<footer className="mt-14 max-w-[660px] border-t border-line pt-4">
						<div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
							<Link href="/blog/" className={FOOTER_LINK}>
								← ALL ENTRIES
							</Link>
							{siteLinks.github ? (
								<a
									href={siteLinks.github}
									target="_blank"
									rel="noopener noreferrer"
									className={FOOTER_LINK}
								>
									SOURCE ↗
								</a>
							) : null}
						</div>
					</footer>
				</article>
			</div>
		</main>
	);
}
