import { TextLink } from "@/components/ui/TextLink";

export default function NotFound() {
	return (
		<main
			id="main-content"
			className="flex min-h-[60vh] items-center py-[72px] md:py-24 xl:py-[120px]"
		>
			<div className="mx-auto flex w-full max-w-content flex-col items-start px-gutter">
				<p className="font-sans text-label leading-[1.3] font-bold tracking-[0.12em] text-muted uppercase">
					404 / OFF THE GRID
				</p>
				<h1 className="mt-6 text-[40px] leading-[44px] font-bold tracking-[-0.04em] text-ink md:text-[56px] md:leading-[60px] xl:text-[80px] xl:leading-[84px]">
					NOT IN
					<br />
					THE GRID.
				</h1>
				<p className="mt-6 max-w-[420px] text-lead text-muted">
					This page is not part of the record. Head back to the grid.
				</p>
				<div className="mt-6">
					<TextLink href="/" arrow="upRight" external={false}>
						BACK TO HOME
					</TextLink>
				</div>
			</div>
		</main>
	);
}
