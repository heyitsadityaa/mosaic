import type { Metadata } from "next";
import Link from "next/link";
import { formatPostDate, getPosts, hasPosts } from "@/lib/blog";
import { buildOpenGraph, buildTwitter } from "@/lib/seo";
import { siteConfig } from "@content/site";

const description = `Notes on ${siteConfig.name}, monochrome design, and keeping software quiet.`;
const ogTitle = `The Log — ${siteConfig.name}`;

const CAPS_MUTED =
	"font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase";

export const metadata: Metadata = {
	title: "The Log",
	description,
	alternates: {
		canonical: "/blog/",
		types: { "application/rss+xml": "/blog/rss.xml" },
	},
	openGraph: buildOpenGraph({ title: ogTitle, description, url: "/blog/" }),
	twitter: buildTwitter({ title: ogTitle, description }),
	robots: hasPosts() ? undefined : { index: false, follow: true },
};

export default function BlogIndexPage() {
	const posts = getPosts();

	return (
		<main
			id="main-content"
			className="py-[72px] md:py-24 xl:py-[120px]"
		>
			<div className="mx-auto flex w-full max-w-content flex-col items-start px-gutter">
				<div className="flex w-full items-center justify-between gap-4">
					<p className={CAPS_MUTED}>WRITING / THE LOG</p>
					<a
						href="/blog/rss.xml"
						className={`${CAPS_MUTED} inline-flex min-h-11 items-center hover:underline hover:underline-offset-4`}
					>
						RSS ↗
					</a>
				</div>
				<h1 className="mt-4 text-[40px] leading-[44px] font-bold tracking-[-0.04em] md:text-[56px] md:leading-[60px] xl:text-[80px] xl:leading-[84px]">
					THE LOG.
				</h1>
				<p className="mt-6 max-w-[520px] text-lead text-muted">
					Notes on {siteConfig.name}, monochrome design, and keeping software
					quiet.
				</p>

				{posts.length === 0 ? (
					<p className="mt-12 w-full max-w-[520px] border-t border-line pt-6 text-lead text-muted">
						No entries yet. The first note is still being written.
					</p>
				) : (
					<ol className="mt-12 w-full border-t border-line">
						{posts.map((post) => (
							<li key={post.slug} className="border-b border-line">
								<Link
									href={`/blog/${post.slug}/`}
									className="group block py-8"
								>
									<div className="flex flex-wrap gap-x-5 gap-y-2">
										<span className={CAPS_MUTED}>{formatPostDate(post.date)}</span>
										<span className={CAPS_MUTED}>
											{post.readingMinutes} MIN READ
										</span>
									</div>
									<h2 className="mt-4 text-[28px] leading-[1.2] font-semibold tracking-[-0.02em] text-ink underline decoration-transparent decoration-2 underline-offset-[6px] transition-[text-decoration-color] duration-[120ms] group-hover:decoration-current group-focus-visible:decoration-current md:text-[32px]">
										{post.title}
									</h2>
									<p className="mt-3 max-w-[620px] text-lead text-muted">
										{post.description}
									</p>
									{post.tags.length > 0 ? (
										<ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
											{post.tags.map((tag) => (
												<li key={tag} className={CAPS_MUTED}>
													{tag}
												</li>
											))}
										</ul>
									) : null}
									<span className="mt-5 inline-flex items-center font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-ink uppercase">
										READ ENTRY ↗
									</span>
								</Link>
							</li>
						))}
					</ol>
				)}
			</div>
		</main>
	);
}
