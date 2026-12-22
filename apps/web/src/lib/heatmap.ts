/**
 * Deterministic sample data for the marketing heatmaps.
 *
 * The sample date matches DESIGN.md (THU · 15 OCT) so month labels, weekday
 * labels and today's cell are stable in a static build.
 */

export const SAMPLE_DATE_LABEL = "THU · 15 OCT";
export const SAMPLE_DAY_INDEX = 3; // Thursday, Monday = 0

const DAY_MS = 86_400_000;
const ANCHOR = Date.UTC(2026, 9, 15); // 2026-10-15, Thursday

function noise(index: number, seed: number): number {
	let x = (Math.imul(index + 1, 374761393) + Math.imul(seed + 1, 668265263)) | 0;
	x = Math.imul(x ^ (x >>> 13), 1274126177);
	x = x ^ (x >>> 16);
	return (x >>> 0) / 4294967296;
}

export type HabitSample = {
	name: string;
	streakLabel: string;
	todayTotal: string;
	seed: number;
	streakDays: number;
	todayLevel: HeatLevel;
};

export const HABIT_SAMPLES: HabitSample[] = [
	{
		name: "Deep Work",
		streakLabel: "12D STREAK",
		todayTotal: "02:30:55",
		seed: 7,
		streakDays: 12,
		todayLevel: 3,
	},
	{
		name: "Reading",
		streakLabel: "4D STREAK",
		todayTotal: "00:30:00",
		seed: 19,
		streakDays: 4,
		todayLevel: 2,
	},
	{
		name: "Gym",
		streakLabel: "0D STREAK",
		todayTotal: "00:00:00",
		seed: 31,
		streakDays: 0,
		todayLevel: 0,
	},
];

export type HeatLevel = 0 | 1 | 2 | 3;

export type MiniHeatCell = {
	key: string;
	level: HeatLevel;
	today: boolean;
};

export type MiniHeatmap = {
	cells: MiniHeatCell[];
};

const MINI_COLUMNS = 17;
const MINI_ROWS = 7;
const MINI_TODAY_INDEX = (MINI_COLUMNS - 1) * MINI_ROWS + SAMPLE_DAY_INDEX;

/**
 * 17 weeks × 7 days, column-major (Mon..Sun per column). The last column is
 * the current week with today on Thursday; days after today stay empty.
 */
export function buildMiniHeatmap(sample: HabitSample): MiniHeatmap {
	const cells: MiniHeatCell[] = [];
	const breakColumn = 8;

	for (let index = 0; index < MINI_COLUMNS * MINI_ROWS; index++) {
		const column = Math.floor(index / MINI_ROWS);
		const row = index % MINI_ROWS;
		const isFuture = column === MINI_COLUMNS - 1 && row > SAMPLE_DAY_INDEX;
		const daysAgo = MINI_TODAY_INDEX - index;

		let level: HeatLevel = 0;
		if (isFuture) {
			level = 0;
		} else if (column === breakColumn) {
			level = 0;
		} else if (daysAgo === 0) {
			level = sample.todayLevel;
		} else if (daysAgo > 0 && daysAgo <= sample.streakDays) {
			level = sample.todayLevel === 3 ? 3 : sample.todayLevel === 2 ? 2 : 1;
		} else {
			const roll = noise(index, sample.seed);
			const density = sample.streakDays === 0 ? 0.14 : sample.streakDays >= 10 ? 0.62 : 0.38;
			if (roll < density) {
				const pick = noise(index + 500, sample.seed);
				level = pick < 0.5 ? 1 : pick < 0.85 ? 2 : 3;
			}
		}
		cells.push({
			key: `w${column}-d${row}`,
			level,
			today: index === MINI_TODAY_INDEX,
		});
	}

	return { cells };
}

export const FULL_COLUMNS = 13;
export const FULL_ROWS = 7;
export const FULL_TODAY_INDEX = (FULL_COLUMNS - 1) * FULL_ROWS + SAMPLE_DAY_INDEX;

export type FullHeatCell = {
	level: HeatLevel;
	/** -1 for days after today in the current week. */
	future: boolean;
	today: boolean;
	dateLabel: string;
	description: string;
};

export type FullHeatmap = {
	cells: FullHeatCell[];
	months: { label: string; column: number }[];
	weekdays: { label: string; row: number }[];
};

const LEVEL_DESCRIPTION: Record<HeatLevel, string> = {
	0: "no focus logged",
	1: "under 30 minutes",
	2: "30 minutes to 1 hour 29 minutes",
	3: "1 hour 30 minutes or more",
};

export function buildFullHeatmap(): FullHeatmap {
	const cells: FullHeatCell[] = [];
	const seed = 7;
	const breakColumn = 5;

	for (let column = 0; column < FULL_COLUMNS; column++) {
		for (let row = 0; row < FULL_ROWS; row++) {
			const index = column * FULL_ROWS + row;
			const future = index > FULL_TODAY_INDEX;
			const today = index === FULL_TODAY_INDEX;
			const daysAgo = FULL_TODAY_INDEX - index;

			let level: HeatLevel = 0;
			if (future) {
				level = 0;
			} else if (today) {
				level = 3;
			} else if (column === breakColumn) {
				level = 0;
			} else if (daysAgo > 0 && daysAgo < 12) {
				// 12-day streak ending today.
				level = daysAgo % 5 === 0 ? 2 : 3;
			} else {
				const roll = noise(index, seed);
				if (roll < 0.66) {
					const pick = noise(index + 900, seed);
					level = pick < 0.45 ? 1 : pick < 0.8 ? 2 : 3;
				}
			}

			const date = new Date(ANCHOR + (index - FULL_TODAY_INDEX) * DAY_MS);
			const dateLabel = date.toLocaleDateString("en-US", {
				month: "short",
				day: "numeric",
				timeZone: "UTC",
			});

			cells.push({
				level,
				future,
				today,
				dateLabel,
				description: future ? "upcoming" : LEVEL_DESCRIPTION[level],
			});
		}
	}

	return {
		cells,
		months: [
			{ label: "JUL", column: 0 },
			{ label: "AUG", column: 4 },
			{ label: "SEP", column: 8 },
			{ label: "OCT", column: 12 },
		],
		weekdays: [
			{ label: "MON", row: 0 },
			{ label: "WED", row: 2 },
			{ label: "FRI", row: 4 },
		],
	};
}

export const RECORD_STATS = [
	{ label: "STREAK", value: "12D", mono: false, heatSquare: true },
	{ label: "TOTAL FOCUS", value: "06:12:00", mono: true, heatSquare: false },
	{ label: "AVG / DAY", value: "00:12:00", mono: true, heatSquare: false },
] as const;
