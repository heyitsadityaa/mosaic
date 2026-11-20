import type { Heatmap } from "@/services/api/habits";

function toDateKey(date: Date) {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

function shiftDateKey(dateKey: string, days: number) {
	const [year, month, day] = dateKey.split("-").map(Number);
	const date = new Date(Date.UTC(year, month - 1, day + days));
	return date.toISOString().slice(0, 10);
}

export function getCurrentStreak(heatmap: Heatmap, today = new Date()) {
	const activeDays = new Set(
		heatmap.filter((cell) => cell.value > 0).map((cell) => cell.date),
	);

	const todayKey = toDateKey(today);
	const yesterdayKey = shiftDateKey(todayKey, -1);

	let cursor = activeDays.has(todayKey)
		? todayKey
		: activeDays.has(yesterdayKey)
			? yesterdayKey
			: null;

	if (!cursor) return 0;

	let streak = 0;
	while (activeDays.has(cursor)) {
		streak += 1;
		cursor = shiftDateKey(cursor, -1);
	}

	return streak;
}
