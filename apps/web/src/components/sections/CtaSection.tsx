import {
	getFinePrint,
	getPrimaryCta,
	getStarCta,
	getStoreLinks,
} from "@/lib/links";
import { CtaButton } from "../ui/CtaButton";
import { ArrowUpRight } from "../ui/Icons";

export function CtaSection() {
	const cta = getPrimaryCta();
	const star = getStarCta();
	const finePrint = getFinePrint("·");
	const storeLinks = getStoreLinks();

	return (
		<section
			className="border-t border-band-line bg-band py-[72px] text-band-text md:py-24"
			aria-labelledby="cta-title"
		>
			<div className="mx-auto grid w-full max-w-content grid-cols-1 gap-10 px-gutter xl:grid-cols-12 xl:items-end xl:gap-x-6">
				<div className="min-w-0 xl:col-span-7" data-reveal>
					<h2
						id="cta-title"
						className="text-[40px] leading-[44px] font-bold tracking-[-0.04em] text-band-text md:text-[56px] md:leading-[60px] xl:text-[80px] xl:leading-[84px]"
					>
						START WITH
						<br />
						ONE HABIT.
					</h2>
				</div>

				<div className="flex min-w-0 flex-col items-start xl:col-span-5 xl:col-start-8" data-reveal>
					{cta || star ? (
						<div className="flex w-full flex-col gap-3 md:w-[342px] xl:w-[220px]">
							{cta ? (
								<CtaButton cta={cta} tone="band" className="w-full" />
							) : null}
							{star ? (
								<CtaButton
									cta={star}
									tone="band"
									variant="outline"
									className="w-full"
								/>
							) : null}
						</div>
					) : null}
					<p className="mt-4 font-sans text-label-sm leading-[1.3] font-semibold tracking-[0.12em] text-band-muted uppercase">
						{finePrint}
					</p>
					<p className="mt-2 font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-band-muted uppercase">
						NO FEEDS · NO BADGES · NO NOISE
					</p>

					{storeLinks.length > 0 ? (
						<ul className="mt-2 flex flex-wrap gap-x-5">
							{storeLinks.map((link) => (
								<li key={link.href}>
									<a
										href={link.href}
										target="_blank"
										rel="noopener noreferrer"
										className="group inline-flex min-h-11 items-center gap-2 font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-band-text uppercase focus-visible:outline-band-text"
									>
										<span className="underline decoration-transparent decoration-1 underline-offset-4 transition-[text-decoration-color] duration-[120ms] group-hover:decoration-current group-focus-visible:decoration-current">
											{link.label}
										</span>
										<ArrowUpRight size={12} className="shrink-0" />
									</a>
								</li>
							))}
						</ul>
					) : null}
				</div>
			</div>
		</section>
	);
}
