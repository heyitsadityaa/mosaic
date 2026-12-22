const PRINCIPLES = [
	{
		number: "01",
		title: "COLOR IS DATA",
		body: "The heatmap is the only chroma in the interface. Green means work; everything else is ink and ground.",
	},
	{
		number: "02",
		title: "ONE TIMER",
		body: "One focus session at a time. MOSAIC never switches timers behind your back.",
	},
	{
		number: "03",
		title: "TODAY ONLY",
		body: "Today's sessions are editable. Yesterday is a record, not a draft.",
	},
	{
		number: "04",
		title: "NO NOISE",
		body: "No feeds, no badges, no confetti. The grid is the reward.",
	},
	{
		number: "05",
		title: "LIGHT / DARK / SYSTEM",
		body: "The interface follows the OS. Grounds stay pure white or pure black; hairlines do the rest.",
	},
	{
		number: "06",
		title: "GOOGLE SIGN-IN",
		body: "One account, no passwords. Sign in with Google and start logging.",
	},
];

export function PrinciplesSection() {
	return (
		<section
			id="principles"
			className="border-t border-line py-section"
			aria-labelledby="principles-title"
		>
			<div className="mx-auto w-full max-w-content px-gutter">
				<p
					className="font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase"
					data-reveal
				>
					04 / THE PRINCIPLES
				</p>

				<div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12 xl:gap-x-6 xl:gap-y-0">
					<h2
						id="principles-title"
						className="text-h2 font-bold tracking-[-0.04em] xl:col-span-5"
						data-reveal
					>
						QUIET
						<br />
						BY DESIGN.
					</h2>
					<p
						className="max-w-[500px] text-lead text-muted md:max-w-none xl:col-span-5 xl:col-start-7"
						data-reveal
					>
						Six rules that keep the app honest.
					</p>
				</div>

				<ol className="mt-12 grid grid-cols-1 gap-x-6 md:mt-16 md:grid-cols-2 md:gap-x-5 xl:grid-cols-3 xl:gap-x-6">
					{PRINCIPLES.map((principle) => (
						<li
							key={principle.number}
							className="border-t border-line py-6 md:py-7"
							data-reveal
						>
							<div className="flex items-center justify-between gap-4">
								<span className="font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase">
									{principle.number}
								</span>
								<span
									className="block size-2 flex-none bg-ink"
									aria-hidden="true"
								/>
							</div>
							<h3 className="mt-3 text-[24px] leading-[1.2] font-semibold tracking-[-0.02em] uppercase">
								{principle.title}
							</h3>
							<p className="mt-2 max-w-[300px] text-[15px] leading-6 text-muted">
								{principle.body}
							</p>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}
