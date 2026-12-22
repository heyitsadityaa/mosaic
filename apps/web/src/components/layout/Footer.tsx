import Link from "next/link";
import { siteConfig } from "@content/site";
import {
	getLegalLinks,
	getStoreLinks,
	isExternalHref,
	siteLinks,
} from "@/lib/links";
import { Mark } from "../ui/Mark";

type FooterLink = {
	label: string;
	href: string;
	external: boolean;
};

type FooterProps = {
	hasBlog: boolean;
};

function titleCase(label: string): string {
	return label
		.toLowerCase()
		.replace(/\b\w/g, (character) => character.toUpperCase());
}

export function Footer({ hasBlog }: FooterProps) {
	const productLinks: FooterLink[] = [
		{ label: "Habits", href: "/#product", external: false },
		{ label: "Focus timer", href: "/#how-it-works", external: false },
		{ label: "Analytics", href: "/#analytics", external: false },
		{ label: "Profile", href: "/#app", external: false },
	];

	const resourceLinks: FooterLink[] = [
		{ label: "Principles", href: "/#principles", external: false },
	];
	if (siteLinks.github) {
		resourceLinks.push({
			label: "Source",
			href: siteLinks.github,
			external: true,
		});
	}
	if (hasBlog) {
		resourceLinks.push({ label: "Blog", href: "/blog/", external: false });
	}
	for (const link of getStoreLinks({ includeDownload: false })) {
		resourceLinks.push({
			label: titleCase(link.label),
			href: link.href,
			external: true,
		});
	}

	const legalLinks: FooterLink[] = getLegalLinks().map((link) => ({
		label: link.label,
		href: link.href,
		external: isExternalHref(link.href),
	}));

	const columns = [
		{ title: "PRODUCT", links: productLinks, legal: false },
		{ title: "RESOURCES", links: resourceLinks, legal: false },
		...(legalLinks.length > 0
			? [{ title: "LEGAL", links: legalLinks, legal: true }]
			: []),
	].filter((column) => column.links.length > 0);

	return (
		<footer className="border-t border-band-line bg-band pt-16 pb-8 text-band-text md:pt-20 md:pb-10 xl:pt-24">
			<div className="mx-auto w-full max-w-content px-gutter">
				<div className="grid grid-cols-1 gap-10 xl:grid-cols-[400px_minmax(0,1fr)] xl:gap-x-6">
					<div className="min-w-0">
						<Link
							href="/"
							className="inline-flex min-h-11 items-center gap-3 text-band-text focus-visible:outline-band-text"
							aria-label="MOSAIC — home"
						>
							<Mark size={40} className="shrink-0" />
							<span className="font-sans text-[13px] leading-none font-bold tracking-[0.16em] uppercase">
								MOSAIC
							</span>
						</Link>
						<p className="mt-4 text-[15px] leading-6 text-band-muted">
							{siteConfig.tagline}
						</p>
					</div>

					<nav
						className="grid grid-cols-2 gap-x-6 gap-y-8 xl:grid-cols-3"
						aria-label="Footer"
					>
						{columns.map((column) => (
							<div
								key={column.title}
								className={`min-w-0 ${
									column.legal
										? "col-span-full md:col-span-1 md:col-start-2 xl:col-start-auto"
										: ""
								}`}
							>
								<p className="font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-band-muted uppercase">
									{column.title}
								</p>
								<ul className="mt-4 flex flex-col gap-3">
									{column.links.map((link) => (
										<li key={`${column.title}-${link.href}-${link.label}`}>
											{link.external ? (
												<a
													href={link.href}
													target="_blank"
													rel="noopener noreferrer"
													className="inline-flex min-h-6 items-center text-[15px] leading-6 text-band-text underline decoration-transparent decoration-1 underline-offset-4 transition-[text-decoration-color] duration-[120ms] hover:decoration-current focus-visible:decoration-current focus-visible:outline-band-text"
												>
													{link.label}
												</a>
											) : (
												<Link
													href={link.href}
													className="inline-flex min-h-6 items-center text-[15px] leading-6 text-band-text underline decoration-transparent decoration-1 underline-offset-4 transition-[text-decoration-color] duration-[120ms] hover:decoration-current focus-visible:decoration-current focus-visible:outline-band-text"
												>
													{link.label}
												</Link>
											)}
										</li>
									))}
								</ul>
							</div>
						))}
					</nav>
				</div>

				<div className="mt-12 flex flex-col items-start gap-3 border-t border-band-line pt-6 md:mt-16 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:items-center xl:gap-6">
					<span className="font-sans text-label-sm leading-[1.3] font-semibold tracking-[0.12em] text-band-muted uppercase">
						© 2026 MOSAIC
					</span>
					<span className="font-sans text-label-sm leading-[1.3] font-semibold tracking-[0.12em] text-band-muted uppercase">
						BUILT IN MONOCHROME
					</span>
					<a
						href="#top"
						className="group inline-flex min-h-11 items-center font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-band-text uppercase focus-visible:outline-band-text xl:justify-self-end"
					>
						<span className="underline decoration-transparent decoration-1 underline-offset-4 transition-[text-decoration-color] duration-[120ms] group-hover:decoration-current group-focus-visible:decoration-current">
							BACK TO TOP ↑
						</span>
					</a>
				</div>
			</div>
		</footer>
	);
}
