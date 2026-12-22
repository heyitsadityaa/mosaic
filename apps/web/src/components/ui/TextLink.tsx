import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUpRight } from "./Icons";

type TextLinkProps = {
	href: string;
	children: ReactNode;
	arrow?: "down" | "upRight" | "none";
	/** Show the 8px leading square (DESIGN-WEB.md §5.2). */
	square?: boolean;
	external?: boolean;
	className?: string;
	onClick?: () => void;
};

function isExternal(href: string): boolean {
	return /^(https?:)?\/\//.test(href) || href.startsWith("mailto:");
}

export function TextLink({
	href,
	children,
	arrow = "upRight",
	square = true,
	external,
	className,
	onClick,
}: TextLinkProps) {
	const classes = [
		"group inline-flex min-h-11 items-center gap-3.5 font-sans text-[11px] leading-[1.3] font-bold tracking-[0.12em] text-inherit uppercase [&>svg]:shrink-0",
		className ?? "",
	]
		.filter(Boolean)
		.join(" ");

	const content = (
		<>
			{square ? (
				<span aria-hidden="true" className="block size-2 shrink-0 bg-current" />
			) : null}
			<span className="underline-offset-4 decoration-1 group-hover:underline group-focus-visible:underline">
				{children}
			</span>
			{arrow === "down" ? <ArrowDown size={16} /> : null}
			{arrow === "upRight" ? <ArrowUpRight size={16} /> : null}
		</>
	);

	const openExternal = external ?? isExternal(href);

	if (openExternal) {
		return (
			<a
				href={href}
				className={classes}
				target="_blank"
				rel="noopener noreferrer"
				onClick={onClick}
			>
				{content}
			</a>
		);
	}

	return (
		<Link href={href} className={classes} onClick={onClick}>
			{content}
		</Link>
	);
}
