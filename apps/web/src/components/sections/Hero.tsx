import Link from "next/link";
import type { CSSProperties } from "react";
import { getFinePrint, getPrimaryCta, getStarCta } from "@/lib/links";
import { HabitsScreen, SCREEN_LABELS, ScreenFrame } from "../product/AppScreens";
import { CtaButton } from "../ui/CtaButton";
import { ArrowDown } from "../ui/Icons";

const delay = (index: number) =>
	({ "--hero-index": index }) as CSSProperties;

const HERO_IN =
	"animate-[hero-in_500ms_var(--ease-out)_both] [animation-delay:calc(var(--hero-index,0)_*_60ms)] motion-reduce:animate-[hero-fade_500ms_linear_both] motion-reduce:[animation-delay:0s]";

const CAPS_MUTED =
	"font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase";

export function Hero() {
	const cta = getPrimaryCta();
	const star = getStarCta();
	const finePrint = getFinePrint("·");

	return (
		<section id="hero" className="relative" aria-labelledby="hero-title">
			<div className="mx-auto flex w-full max-w-content flex-col px-gutter pt-12 pb-10 md:pt-16 md:pb-16 xl:grid xl:grid-cols-12 xl:items-stretch xl:gap-x-6 xl:pt-0 xl:pb-12">
				<div className="flex min-w-0 flex-col xl:col-span-6 xl:col-start-1 xl:max-w-[620px] xl:pt-5">
					<p className={`${CAPS_MUTED} ${HERO_IN}`} style={delay(0)}>
						MOSAIC · HABIT TRACKER
					</p>
					<h1
						id="hero-title"
						className={`mt-5 text-display font-bold tracking-[-0.045em] ${HERO_IN}`}
						style={delay(1)}
					>
						FOCUS,
						<br />
						<span className="block whitespace-nowrap">IN CELLS.</span>
					</h1>
					<p
						className={`mt-6 max-w-[342px] text-lead text-muted md:mt-8 md:max-w-[560px] xl:max-w-[520px] ${HERO_IN}`}
						style={delay(2)}
					>
						A monochrome habit tracker for people who count quietly. Start a timer,
						keep a record, and let the grid show the truth.
					</p>
					<div
						className={`mt-8 flex flex-col items-stretch gap-5 md:mt-10 md:flex-row md:flex-wrap md:items-center md:gap-6 ${HERO_IN}`}
						style={delay(3)}
					>
						{cta ? (
							<CtaButton
								cta={cta}
								className="w-full md:w-auto md:min-w-[200px]"
							/>
						) : null}
						{star ? (
							<CtaButton
								cta={star}
								variant="outline"
								className="w-full md:w-auto md:min-w-[160px]"
							/>
						) : null}
						<Link
							href="#how-it-works"
							className="group inline-flex min-h-11 items-center justify-center gap-3.5 font-sans text-[11px] leading-[1.3] font-bold tracking-[0.12em] text-ink uppercase [&>svg]:shrink-0 md:justify-start"
						>
							<span className="underline decoration-transparent decoration-1 underline-offset-4 transition-[text-decoration-color] duration-[120ms] group-hover:underline group-focus-visible:underline">
								SEE HOW IT WORKS
							</span>
							<ArrowDown size={16} />
						</Link>
					</div>
					<p
						className={`mt-5 font-sans text-label-sm leading-[1.3] font-semibold tracking-[0.12em] text-muted uppercase md:mt-6 ${HERO_IN}`}
						style={delay(4)}
					>
						{finePrint}
					</p>
					<div
						className="hidden font-sans text-[10px] leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase xl:mt-auto xl:inline-flex xl:items-center xl:gap-2 xl:pt-10 [&>svg]:shrink-0"
						aria-hidden="true"
					>
						<span>SCROLL</span>
						<ArrowDown size={12} />
					</div>
				</div>

				<div className="mt-12 flex min-w-0 flex-col items-center md:mt-16 xl:col-span-6 xl:col-start-7 xl:mt-0">
					<div className="ml-[calc(50%_-_50vw)] w-screen self-start animate-[hero-screen-in_600ms_var(--ease-out)_120ms_both] motion-reduce:animate-[hero-fade_600ms_linear_both] motion-reduce:[animation-delay:0s] md:mx-0 md:w-[390px] md:max-w-full md:self-center">
						<ScreenFrame label={SCREEN_LABELS.timerMinimized}>
							<HabitsScreen withPip />
						</ScreenFrame>
					</div>
					<p className="mt-3 text-center font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase">
						<span className="inline dark:hidden os-dark:hidden">
							05 · TIMER MINIMIZED · LIGHT
						</span>
						<span className="hidden dark:inline os-dark:inline">
							05 · TIMER MINIMIZED · DARK
						</span>
					</p>
				</div>
			</div>
		</section>
	);
}
