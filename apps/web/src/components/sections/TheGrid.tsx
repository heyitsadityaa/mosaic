import { HABIT_SAMPLES } from "@/lib/heatmap";
import { WebHabitCard } from "../product/HabitCards";

const FEATURES = [
	"13 WEEKS AT A GLANCE",
	"TODAY'S CELL, MARKED",
	"NO HABIT COLORS",
];

export function TheGrid() {
	return (
		<section
			id="product"
			className="border-t border-line py-section"
			aria-labelledby="grid-title"
		>
			<div className="mx-auto w-full max-w-content px-gutter">
				<div
					className="flex items-baseline justify-between gap-4"
					data-reveal
				>
					<span className="font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase">
						01 / THE GRID
					</span>
					<span className="text-right font-sans text-label-sm leading-[1.3] font-semibold tracking-[0.12em] text-muted uppercase">
						THIRTEEN WEEKS
					</span>
				</div>

				<div className="mt-6 grid grid-cols-1 gap-6 md:gap-7 xl:grid-cols-12 xl:gap-x-6 xl:gap-y-0">
					<h2
						id="grid-title"
						className="text-h2 font-bold tracking-[-0.04em] xl:col-span-5"
						data-reveal
					>
						ONE GRID
						<br />
						PER HABIT.
					</h2>
					<div className="min-w-0 xl:col-span-5 xl:col-start-7">
						<p className="text-lead text-muted" data-reveal>
							Deep Work, Reading, Gym — separate histories, separate grids.
							Thirteen weeks at a glance, one cell for every day. The only color
							is the work itself.
						</p>
						<ul
							className="mt-6 flex flex-col gap-2.5 md:mt-8 md:gap-3"
							data-reveal
						>
							{FEATURES.map((feature) => (
								<li
									key={feature}
									className="flex items-center font-sans text-[10px] leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase md:text-[11px]"
								>
									<span
										className="mr-3 block size-2 flex-none bg-ink"
										aria-hidden="true"
									/>
									{feature}
								</li>
							))}
						</ul>
					</div>
				</div>

				<div
					className="mt-12 grid grid-cols-1 gap-4 md:mt-16 md:grid-cols-2 md:gap-5 xl:grid-cols-3 xl:gap-6"
					data-reveal
				>
					{HABIT_SAMPLES.map((sample) => (
						<WebHabitCard key={sample.name} sample={sample} />
					))}
				</div>
			</div>
		</section>
	);
}
