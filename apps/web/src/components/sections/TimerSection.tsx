import { FlipClock } from "../product/FlipClock";
import { PauseIcon } from "../ui/Icons";

const STEPS = [
	{
		label: "01 START FROM A HABIT",
		body: "Press play on any habit card.",
	},
	{
		label: "02 MINIMIZE TO THE CORNER",
		body: "The timer follows you across the app.",
	},
	{
		label: "03 END AND IT'S LOGGED",
		body: "One session, added to today.",
	},
];

export function TimerSection() {
	return (
		<section
			id="how-it-works"
			className="border-y border-band-line bg-band py-section text-band-text"
			aria-labelledby="timer-title"
		>
			<div className="mx-auto grid w-full max-w-content grid-cols-1 px-gutter xl:grid-cols-2 xl:items-start xl:gap-x-6">
				<div className="min-w-0 xl:col-start-1 xl:row-start-1" data-reveal>
					<p className="font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-band-muted uppercase">
						02 / THE TIMER
					</p>
					<h2
						id="timer-title"
						className="mt-5 text-[40px] leading-[44px] font-bold tracking-[-0.04em] text-band-text md:mt-6 md:text-[56px] md:leading-[60px] xl:text-[80px] xl:leading-[76px]"
					>
						START.
						<br />
						FOCUS.
						<br />
						LAND.
					</h2>
					<p className="mt-6 max-w-[460px] text-lead text-muted">
						One timer, one habit. Start from a card, minimize it to the corner,
						and end the session when the work is done. It lands in today&apos;s
						grid.
					</p>
				</div>

				<div
					className="mt-12 flex min-w-0 flex-col items-center text-center md:mt-16 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:mt-5 xl:self-start"
					data-reveal
				>
					<FlipClock />
					<p className="mt-6 font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-band-text uppercase">
						FOCUS SESSION · DEEP WORK
					</p>
					<p className="mt-2 text-[11px] leading-[1.3] font-normal tracking-[0.08em] text-band-muted uppercase">
						STARTED 9:41
					</p>

					<div
						className="mt-8 flex w-full max-w-[342px] flex-col items-center gap-6 md:max-w-none md:flex-row md:justify-center"
						aria-hidden="true"
					>
						<span className="inline-flex size-16 flex-none items-center justify-center rounded-full bg-band-text text-band">
							<PauseIcon size={24} />
						</span>
						<span className="inline-flex h-14 w-full items-center justify-center bg-band-text font-sans text-[11px] leading-none font-bold tracking-[0.12em] text-band uppercase md:h-[52px] md:w-[342px]">
							END SESSION
						</span>
					</div>
				</div>

				<ol
					className="mt-12 xl:col-start-1 xl:row-start-2 xl:self-end"
					data-reveal
				>
					{STEPS.map((step) => (
						<li
							key={step.label}
							className="flex flex-col gap-1 border-t border-band-line py-[18px]"
						>
							<span className="font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-band-text uppercase">
								{step.label}
							</span>
							<span className="text-[15px] leading-6 text-band-muted">
								{step.body}
							</span>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}
