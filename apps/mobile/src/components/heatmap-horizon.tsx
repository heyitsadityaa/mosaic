import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { useAppTheme } from "@/components/app-theme-provider";
import { memo } from "react";

// 02A "Heatmap Horizon" from the Penpot illustration studies. This placement
// crops the 16px side margins from the 300×300 board so the 17×13 cell field
// spans the full width of the phone. Cells stay square because the SVG viewBox
// and the rendered box share the same aspect ratio. The 440px cap keeps the
// illustration phone-sized on tablets and desktop web. The field is static and
// centered for now; motion can be added here later if a direction is chosen.
const COLUMNS = 17;
const ROWS = 13;
const CELL = 12;
const CELL_RADIUS = 2;
const GAP = 4;
const MAX_WIDTH = 440;

const FIELD_WIDTH = COLUMNS * CELL + (COLUMNS - 1) * GAP;
const FIELD_HEIGHT = ROWS * CELL + (ROWS - 1) * GAP;

// The 02A matrix, one character per cell: "." empty, "+" level 1, "o" level 2,
// "#" level 3. Keep the rows verbatim so the silhouette matches the board.
const BASE_ROWS = [
	".........+o+.....",
	"........+##o.....",
	"........o#o#+....",
	"........#o+oo....",
	".......+#+.+#....",
	"+.....+oo...#+...",
	"o....+o#+...o+...",
	"#++++o#o....+o...",
	"ooooo##+.....#+++",
	"+####o+......oo+o",
	".oooo++......+#o#",
	".++++.........o#o",
	"..............+o+",
] as const;

const LEVELS = [1, 2, 3] as const;
const LEVEL_BY_CHARACTER: Record<string, number> = {
	".": 0,
	"+": 1,
	o: 2,
	"#": 3,
};
const LEVEL_OPACITY = { 1: 0.28, 2: 0.6, 3: 1 } as const;

function createGrid(rows: readonly string[]): readonly (readonly string[])[] {
	return rows.map((row) => Array.from(row));
}

function buildPath(
	rows: readonly (readonly string[])[],
	level: number,
): string {
	const commands: string[] = [];

	for (let row = 0; row < ROWS; row += 1) {
		for (let column = 0; column < COLUMNS; column += 1) {
			const cellLevel = LEVEL_BY_CHARACTER[rows[row][column]] ?? 0;
			if (cellLevel !== level) {
				continue;
			}

			const x = column * (CELL + GAP);
			const y = row * (CELL + GAP);
			const inner = CELL - CELL_RADIUS * 2;
			commands.push(
				`M${x + CELL_RADIUS} ${y}h${inner}` +
					`a${CELL_RADIUS} ${CELL_RADIUS} 0 0 1 ${CELL_RADIUS} ${CELL_RADIUS}` +
					`v${inner}` +
					`a${CELL_RADIUS} ${CELL_RADIUS} 0 0 1 -${CELL_RADIUS} ${CELL_RADIUS}` +
					`h-${inner}` +
					`a${CELL_RADIUS} ${CELL_RADIUS} 0 0 1 -${CELL_RADIUS} -${CELL_RADIUS}` +
					`v-${inner}` +
					`a${CELL_RADIUS} ${CELL_RADIUS} 0 0 1 ${CELL_RADIUS} -${CELL_RADIUS}Z`,
			);
		}
	}

	return commands.join("");
}

const BASE_GRID = createGrid(BASE_ROWS);
const EMPTY_PATH = buildPath(
	createGrid(Array.from({ length: ROWS }, () => ".".repeat(COLUMNS))),
	0,
);
const BASE_PATHS = LEVELS.map((level) => ({
	level,
	path: buildPath(BASE_GRID, level),
}));

function HeatmapHorizonComponent() {
	const { isDark } = useAppTheme();

	const ink = isDark ? "#FFFFFF" : "#000000";
	const emptyCell = isDark ? "#151515" : "#F0F0F0";

	return (
		<View
			aria-hidden
			accessibilityElementsHidden
			accessible={false}
			importantForAccessibility="no-hide-descendants"
			pointerEvents="none"
			style={{
				alignSelf: "center",
				aspectRatio: FIELD_WIDTH / FIELD_HEIGHT,
				maxWidth: MAX_WIDTH,
				width: "100%",
			}}
		>
			<Svg
				height="100%"
				viewBox={`0 0 ${FIELD_WIDTH} ${FIELD_HEIGHT}`}
				width="100%"
			>
				<Path d={EMPTY_PATH} fill={emptyCell} />
				{BASE_PATHS.map(({ level, path }) => (
					<Path
						key={`level-${level}`}
						d={path}
						fill={ink}
						fillOpacity={LEVEL_OPACITY[level]}
					/>
				))}
			</Svg>
		</View>
	);
}

export const HeatmapHorizon = memo(HeatmapHorizonComponent);
