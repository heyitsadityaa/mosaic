type IconProps = {
	size?: number;
	className?: string;
};

const base = {
	fill: "none",
	stroke: "currentColor",
	strokeWidth: 2,
	strokeLinecap: "square" as const,
	strokeLinejoin: "miter" as const,
	"aria-hidden": true,
	focusable: false,
};

export function ArrowDown({ size = 16, className }: IconProps) {
	return (
		<svg width={size} height={size} viewBox="0 0 16 16" {...base} className={className}>
			<path d="M8 2v12M3.5 9.5 8 14l4.5-4.5" />
		</svg>
	);
}

export function ArrowUpRight({ size = 16, className }: IconProps) {
	return (
		<svg width={size} height={size} viewBox="0 0 16 16" {...base} className={className}>
			<path d="M4 12 12 4M5 4h7v7" />
		</svg>
	);
}

export function ArrowUp({ size = 16, className }: IconProps) {
	return (
		<svg width={size} height={size} viewBox="0 0 16 16" {...base} className={className}>
			<path d="M8 14V2M3.5 6.5 8 2l4.5 4.5" />
		</svg>
	);
}

export function MenuIcon({ size = 18, className }: IconProps) {
	return (
		<svg width={size} height={size} viewBox="0 0 18 18" {...base} className={className}>
			<path d="M1 4h16M1 9h16M1 14h16" />
		</svg>
	);
}

export function CloseIcon({ size = 20, className }: IconProps) {
	return (
		<svg width={size} height={size} viewBox="0 0 20 20" {...base} className={className}>
			<path d="M3 3l14 14M17 3 3 17" />
		</svg>
	);
}

export function PlayIcon({ size = 16, className }: IconProps) {
	return (
		<svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" focusable="false" className={className}>
			<path d="M6 3.5 16.5 10 6 16.5Z" fill="currentColor" />
		</svg>
	);
}

export function PauseIcon({ size = 24, className }: IconProps) {
	return (
		<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className}>
			<rect x="5" y="1" width="6" height="22" fill="currentColor" />
			<rect x="13" y="1" width="6" height="22" fill="currentColor" />
		</svg>
	);
}

export function ExpandIcon({ size = 12, className }: IconProps) {
	return (
		<svg width={size} height={size} viewBox="0 0 12 12" {...base} className={className}>
			<path d="M7 1h4v4M5 11H1V7M11 1 7 5M1 11l4-4" />
		</svg>
	);
}

export function ChevronDownIcon({ size = 14, className }: IconProps) {
	return (
		<svg width={size} height={size} viewBox="0 0 14 14" {...base} className={className}>
			<path d="m2.5 5 4.5 4.5L11.5 5" />
		</svg>
	);
}

export function PlusIcon({ size = 18, className }: IconProps) {
	return (
		<svg width={size} height={size} viewBox="0 0 18 18" {...base} className={className}>
			<path d="M9 2v14M2 9h14" />
		</svg>
	);
}

export function OverflowIcon({ size = 18, className }: IconProps) {
	return (
		<svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true" focusable="false" className={className}>
			<circle cx="9" cy="3" r="2" fill="currentColor" />
			<circle cx="9" cy="9" r="2" fill="currentColor" />
			<circle cx="9" cy="15" r="2" fill="currentColor" />
		</svg>
	);
}
