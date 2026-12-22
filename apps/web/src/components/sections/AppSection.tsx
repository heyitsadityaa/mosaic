import { AppStrip } from "./AppStrip";

export function AppSection() {
	return (
		<section
			id="app"
			className="border-t border-line py-section"
			aria-labelledby="app-title"
		>
			<div className="mx-auto w-full max-w-content px-gutter">
				<p
					className="font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase"
					data-reveal
				>
					05 / THE APP
				</p>

				<div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-end xl:gap-x-6 xl:gap-y-0">
					<h2
						id="app-title"
						className="text-h2 font-bold tracking-[-0.04em] xl:col-span-7"
						data-reveal
					>
						THREE TABS.
						<br />
						NO DETOURS.
					</h2>
					<p
						className="max-w-[460px] text-lead text-muted xl:col-span-5 xl:col-start-8"
						data-reveal
					>
						Habits, Analytics, Profile. Three tabs, one quiet system.
					</p>
				</div>

				<AppStrip />
			</div>
		</section>
	);
}
