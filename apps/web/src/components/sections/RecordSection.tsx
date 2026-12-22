import { RECORD_STATS } from "@/lib/heatmap";
import { FullHeatmap } from "../product/Heatmaps";

const NOTE =
	"Stats are per habit. All-time totals and cross-habit rollups are not part of Phase 1.";

function StatValue({
	mono,
	heatSquare,
	value,
	context,
}: {
	mono: boolean;
	heatSquare: boolean;
	value: string;
	context: "feature" | "stat";
}) {
	const base = mono
		? "inline-flex items-center font-mono text-[18px] leading-[1.2] font-extrabold tracking-[-0.02em] tabular-nums"
		: "inline-flex items-center font-sans text-[20px] leading-[1.2] font-bold tracking-[-0.01em] tabular-nums";
	const responsive =
		context === "stat"
			? mono
				? "md:text-[20px] md:leading-none"
				: "md:text-[24px] md:leading-none"
			: mono
				? "xl:text-[20px] xl:leading-none"
				: "xl:text-[24px] xl:leading-none";

	return (
		<span className={`${base} ${responsive}`}>
			{heatSquare ? (
				<span
					className="mr-3 inline-block size-2 flex-none bg-heat-low align-middle"
					aria-hidden="true"
				/>
			) : null}
			{value}
		</span>
	);
}

export function RecordSection() {
	return (
		<section
			id="analytics"
			className="border-t border-line py-section"
			aria-labelledby="record-title"
		>
			<div className="mx-auto w-full max-w-content px-gutter">
				<div
					className="flex items-baseline justify-between gap-4"
					data-reveal
				>
					<span className="font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase">
						03 / THE RECORD
					</span>
				</div>

				<div className="mt-6 grid grid-cols-1 gap-12 xl:grid-cols-12 xl:gap-x-6 xl:gap-y-0">
					<div className="min-w-0 xl:col-span-5">
						<h2
							id="record-title"
							className="text-h2 font-bold tracking-[-0.04em]"
							data-reveal
						>
							THE WORK,
							<br />
							MEASURED.
						</h2>
						<p
							className="mt-6 max-w-[506px] text-lead text-muted md:max-w-none"
							data-reveal
						>
							A streak, a total, and an average per day. Per habit, for a year, a
							month, or a week. No cross-habit rollups; nothing that flattens one
							habit into another.
						</p>

						<dl
							className="mt-8 hidden border-t border-line pt-5 xl:block"
							data-reveal
						>
							{RECORD_STATS.map((stat) => (
								<div
									key={stat.label}
									className="flex items-center justify-between gap-4 py-2"
								>
									<dt className="font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase">
										{stat.label}
									</dt>
									<dd className="flex items-center">
										<StatValue
											mono={stat.mono}
											heatSquare={stat.heatSquare}
											value={stat.value}
											context="feature"
										/>
									</dd>
								</div>
							))}
						</dl>

						<p
							className="mt-6 hidden max-w-[300px] text-[12px] leading-[18px] font-normal text-muted xl:block"
							data-reveal
						>
							{NOTE}
						</p>
					</div>

					<div className="flex min-w-0 flex-col xl:col-span-7 xl:col-start-6">
						<FullHeatmap />

						<dl
							className="mt-8 flex flex-col border-t border-line md:grid md:grid-cols-3 md:gap-6 md:pt-5"
							data-reveal
						>
							{RECORD_STATS.map((stat) => (
								<div
									key={stat.label}
									className="flex items-center justify-between gap-4 border-b border-line py-3.5 md:flex-col md:items-start md:justify-start md:gap-2 md:border-b-0 md:p-0"
								>
									<dt className="font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase">
										{stat.label}
									</dt>
									<dd className="flex items-center">
										<StatValue
											mono={stat.mono}
											heatSquare={stat.heatSquare}
											value={stat.value}
											context="stat"
										/>
									</dd>
								</div>
							))}
						</dl>

						<p
							className="mt-6 max-w-[300px] text-[12px] leading-[18px] font-normal text-muted xl:hidden"
							data-reveal
						>
							{NOTE}
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
