import { Mark } from "../ui/Mark";

export function Manifesto() {
	return (
		<section
			className="border-y border-line bg-surface"
			aria-label="Color is data"
		>
			<div className="mx-auto flex min-h-[240px] w-full max-w-content flex-col items-start justify-center gap-5 px-gutter py-10 md:min-h-[200px] md:flex-row md:items-center md:gap-6 md:py-8 xl:min-h-[160px]">
				<Mark size={24} className="shrink-0 text-ink" />
				<p className="font-sans text-[24px] leading-[30px] font-bold tracking-[-0.02em] uppercase md:max-w-[620px] md:text-[28px] md:leading-[34px] xl:max-w-none xl:text-[32px] xl:leading-[38px]">
					<span className="block font-bold text-ink xl:inline">
						COLOR IS DATA.
					</span>
					<span className="block font-normal text-muted xl:ml-2 xl:inline">
						EVERYTHING ELSE IS INK.
					</span>
				</p>
				<span
					className="hidden size-2 flex-none bg-ink md:ml-auto md:block"
					aria-hidden="true"
				/>
			</div>
		</section>
	);
}
