"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Progressive scroll reveal. Elements with [data-reveal] stay visible when
 * JavaScript is unavailable because the hidden state is gated on `.js`
 * (added in the document head before paint).
 *
 * Re-runs on pathname changes so client-side navigations back to the landing
 * page observe the newly mounted sections instead of leaving them hidden.
 */
export function Reveal() {
	const pathname = usePathname();

	useEffect(() => {
		if (pathname !== "/") return;

		const elements = Array.from(
			document.querySelectorAll<HTMLElement>("[data-reveal]"),
		);
		if (elements.length === 0) return;

		if (!("IntersectionObserver" in window)) {
			for (const element of elements) element.classList.add("is-visible");
			return;
		}

		const reveal = (element: Element) => {
			element.classList.add("is-visible");
		};

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						reveal(entry.target);
						observer.unobserve(entry.target);
					}
				}
			},
			{ threshold: 0.2 },
		);

		for (const element of elements) {
			const rect = element.getBoundingClientRect();
			const inView =
				rect.top < window.innerHeight && rect.bottom > 0 && rect.height > 0;
			if (inView && rect.top >= 0) {
				reveal(element);
			} else {
				observer.observe(element);
			}
		}

		return () => observer.disconnect();
	}, [pathname]);

	return null;
}
