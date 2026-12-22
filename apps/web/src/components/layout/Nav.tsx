"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { getPrimaryCta, getStarCta, isExternalHref, siteLinks } from "@/lib/links";
import { CtaButton } from "../ui/CtaButton";
import { CloseIcon, MenuIcon } from "../ui/Icons";
import { Mark } from "../ui/Mark";
import { ThemeControl } from "../ui/ThemeControl";

type NavProps = {
	hasBlog: boolean;
};

const FOCUSABLE =
	'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const BRAND_LINK =
	"inline-flex min-h-11 flex-none items-center gap-3 text-ink";
const BRAND_GROUP =
	"flex min-w-0 flex-none items-center gap-2 xl:col-start-1 xl:justify-self-start";
const BRAND_MARK = "size-6 shrink-0 md:size-7";
const WORDMARK =
	"font-sans text-[12.5px] leading-none font-bold tracking-[0.16em] uppercase md:text-[13px]";
const NAV_ITEM =
	"underline decoration-transparent decoration-1 underline-offset-[6px] transition-[color,text-decoration-color] duration-[120ms] hover:text-ink hover:decoration-current focus-visible:text-ink focus-visible:decoration-current";

export function Nav({ hasBlog }: NavProps) {
	const [open, setOpen] = useState(false);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const sheetRef = useRef<HTMLDivElement>(null);

	const cta = getPrimaryCta();
	const star = getStarCta();
	const signIn = siteLinks.signIn;

	const links = [
		{ label: "PRODUCT", href: "/#product" },
		{ label: "HOW IT WORKS", href: "/#how-it-works" },
		{ label: "PRINCIPLES", href: "/#principles" },
		...(hasBlog ? [{ label: "BLOG", href: "/blog/" }] : []),
	];

	const close = useCallback(() => setOpen(false), []);

	useEffect(() => {
		if (!open) return;
		const previouslyFocused = document.activeElement as HTMLElement | null;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";

		const sheet = sheetRef.current;
		const getFocusable = () =>
			Array.from(sheet?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);

		getFocusable()[0]?.focus();

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				setOpen(false);
				return;
			}
			if (event.key !== "Tab") return;
			const items = getFocusable();
			if (items.length === 0) return;
			const first = items[0];
			const last = items[items.length - 1];
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		};

		const desktop = window.matchMedia("(min-width: 1200px)");
		const handleDesktop = (event: MediaQueryListEvent) => {
			if (event.matches) setOpen(false);
		};

		document.addEventListener("keydown", handleKeyDown);
		desktop.addEventListener("change", handleDesktop);

		return () => {
			document.removeEventListener("keydown", handleKeyDown);
			desktop.removeEventListener("change", handleDesktop);
			document.body.style.overflow = previousOverflow;
			(previouslyFocused ?? triggerRef.current)?.focus();
		};
	}, [open]);

	return (
		<header className="sticky top-0 z-50 h-nav border-b border-line bg-ground">
			<div className="relative mx-auto flex h-full w-full max-w-content items-center justify-between gap-6 px-gutter xl:grid xl:grid-cols-[1fr_auto_1fr] xl:gap-6">
				<div className={BRAND_GROUP}>
					<Link href="/" className={BRAND_LINK} aria-label="MOSAIC — home">
						<Mark size={24} className={BRAND_MARK} />
						<span className={WORDMARK}>MOSAIC</span>
					</Link>
					{star ? (
						<div className="hidden flex-none sm:block">
							<CtaButton cta={star} size="small" variant="outline" />
						</div>
					) : null}
				</div>

				<nav
					className="hidden xl:col-start-2 xl:flex xl:items-center xl:justify-self-center xl:gap-8"
					aria-label="Primary"
				>
					{links.map((link) => (
						<Link
							key={link.href}
							href={link.href}
							className={`inline-flex min-h-11 items-center font-sans text-[11px] leading-none font-bold tracking-[0.12em] whitespace-nowrap text-muted uppercase ${NAV_ITEM}`}
						>
							{link.label}
						</Link>
					))}
				</nav>

				<div className="flex flex-none items-center gap-3 xl:col-start-3 xl:w-max xl:justify-self-end xl:gap-5">
					<div className="hidden flex-none md:block">
						<ThemeControl />
					</div>

					{signIn ? (
						<a
							href={signIn}
							className={`hidden min-h-11 flex-none items-center font-sans text-[11px] leading-none font-bold tracking-[0.12em] whitespace-nowrap text-muted uppercase xl:inline-flex ${NAV_ITEM}`}
							{...(isExternalHref(signIn)
								? { target: "_blank", rel: "noopener noreferrer" }
								: {})}
						>
							SIGN IN
						</a>
					) : null}

					{cta ? (
						<div className="hidden flex-none md:block [&>a]:min-w-[148px]">
							<CtaButton cta={cta} size="small" />
						</div>
					) : null}

					<button
						ref={triggerRef}
						type="button"
						className="inline-flex size-11 items-center justify-center rounded-none border border-ink bg-transparent text-ink transition-transform duration-150 ease-out active:scale-[0.98] hover:bg-ink hover:text-ground xl:hidden"
						aria-label="Open menu"
						aria-haspopup="dialog"
						aria-expanded={open}
						aria-controls="site-menu"
						onClick={() => setOpen(true)}
					>
						<MenuIcon size={18} />
					</button>
				</div>
			</div>

			{open ? (
				<div
					ref={sheetRef}
					id="site-menu"
					className="fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-ground text-ink animate-[sheet-in_250ms_var(--ease-out)_both] motion-reduce:animate-none xl:hidden"
					role="dialog"
					aria-modal="true"
					aria-label="Menu"
				>
					<div className="mx-auto flex h-16 w-full max-w-content flex-none items-center justify-between gap-4 px-gutter">
						<Link
							href="/"
							className={BRAND_LINK}
							aria-label="MOSAIC — home"
							onClick={close}
						>
							<Mark size={24} className={BRAND_MARK} />
							<span className={WORDMARK}>MOSAIC</span>
						</Link>
						<button
							type="button"
							className="inline-flex size-11 flex-none items-center justify-center rounded-none border border-ink text-ink transition-transform duration-150 ease-out active:scale-[0.98] hover:bg-ink hover:text-ground"
							aria-label="Close menu"
							onClick={close}
						>
							<CloseIcon size={20} />
						</button>
					</div>

					<nav
						className="mx-auto w-full max-w-content flex-none px-gutter pt-4"
						aria-label="Menu"
					>
						<ul>
							{links.map((link) => (
								<li
									key={link.href}
									className="border-t border-line last:border-b"
								>
									<Link
										href={link.href}
										className="flex min-h-[84px] items-center py-5 font-sans text-[40px] leading-[44px] font-bold tracking-[-0.04em] text-ink uppercase underline decoration-transparent decoration-2 underline-offset-[6px] transition-[text-decoration-color] duration-[120ms] hover:decoration-current focus-visible:decoration-current"
										onClick={close}
									>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
						{signIn ? (
							<a
								href={signIn}
								className="mt-6 inline-flex min-h-11 items-center text-[16px] leading-[1.4] font-semibold text-muted underline decoration-transparent underline-offset-4 transition-[color,text-decoration-color] duration-[120ms] hover:decoration-current focus-visible:decoration-current"
								onClick={close}
								{...(isExternalHref(signIn)
									? { target: "_blank", rel: "noopener noreferrer" }
									: {})}
							>
								SIGN IN
							</a>
						) : null}
					</nav>

					<div className="no-js:hidden mx-auto w-full max-w-content flex-none px-gutter pt-6">
						<p className="mb-2.5 block font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase">
							APPEARANCE
						</p>
						<ThemeControl fullWidth />
					</div>

					<div className="mx-auto mt-auto flex w-full max-w-content flex-none flex-col gap-3 px-gutter pt-8 pb-8">
						{cta ? (
							<CtaButton cta={cta} className="w-full" onClick={close} />
						) : null}
						{star ? (
							<CtaButton
								cta={star}
								variant="outline"
								className="w-full"
								onClick={close}
							/>
						) : null}
					</div>
				</div>
			) : null}
		</header>
	);
}
