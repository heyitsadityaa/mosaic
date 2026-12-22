import Link from "next/link";
import type { ReactNode } from "react";
import type { Cta } from "@/lib/links";

type CtaButtonProps = {
	cta: Cta;
	/** "large" = 56px tall, "small" = 44px tall nav variant. */
	size?: "large" | "small";
	/** "ground" follows the page theme; "band" is a chalk button for dark bands. */
	tone?: "ground" | "band";
	/** "solid" is the primary fill; "outline" is a secondary action. */
	variant?: "solid" | "outline";
	className?: string;
	children?: ReactNode;
	onClick?: () => void;
};

const BASE =
	"inline-flex items-center justify-center rounded-none border font-sans text-[11px] leading-none font-bold tracking-[0.12em] uppercase indent-[0.12em] whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.98] motion-reduce:transition-[background-color,border-color,color] motion-reduce:active:scale-100";

const TONES = {
	ground: {
		solid:
			"border-transparent bg-ink text-ground hover:border-ink hover:bg-transparent hover:text-ink",
		outline:
			"border-ink bg-transparent text-ink hover:bg-ink hover:text-ground",
	},
	band: {
		solid:
			"border-transparent bg-band-text text-band hover:border-band-text hover:bg-transparent hover:text-band-text focus-visible:outline-band-text",
		outline:
			"border-band-text bg-transparent text-band-text hover:bg-band-text hover:text-band focus-visible:outline-band-text",
	},
} as const;

const SIZES = {
	large: "h-14 px-7",
	small: "h-11 px-5",
} as const;

export function CtaButton({
	cta,
	size = "large",
	tone = "ground",
	variant = "solid",
	className,
	children,
	onClick,
}: CtaButtonProps) {
	const classes = [BASE, SIZES[size], TONES[tone][variant], className ?? ""]
		.filter(Boolean)
		.join(" ");

	const content = children ?? cta.label;

	if (cta.external) {
		return (
			<a
				href={cta.href}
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
		<Link href={cta.href} className={classes} onClick={onClick}>
			{content}
		</Link>
	);
}
