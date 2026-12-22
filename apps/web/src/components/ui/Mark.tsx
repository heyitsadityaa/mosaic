type MarkProps = {
	size?: number;
	className?: string;
};

/** The 3×3 MOSAIC mark from DESIGN.md §2.2 / DESIGN-WEB.md §5.1. */
export function Mark({ size = 28, className }: MarkProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 60 60"
			fill="none"
			aria-hidden="true"
			focusable="false"
			className={className}
		>
			<rect x="0" y="0" width="16" height="16" fill="currentColor" />
			<rect x="22" y="22" width="16" height="16" fill="currentColor" />
			<rect x="44" y="44" width="16" height="16" fill="currentColor" />
			<rect x="44" y="0" width="16" height="16" fill="currentColor" />
			<rect x="0" y="44" width="16" height="16" fill="currentColor" />
			<rect x="23" y="1" width="14" height="14" stroke="currentColor" strokeWidth="2" />
			<rect x="1" y="23" width="14" height="14" stroke="currentColor" strokeWidth="2" />
			<rect x="45" y="23" width="14" height="14" stroke="currentColor" strokeWidth="2" />
			<rect x="23" y="45" width="14" height="14" stroke="currentColor" strokeWidth="2" />
		</svg>
	);
}
