import { View } from "react-native";

// Mini mark geometry from DESIGN.md §2.2: an 18px 3×3 mosaic with a 4.8px
// step, five filled diagonal tiles, and four outlined off-diagonal tiles.
const MARK_TILE = 4.8;
const MARK_STEP = 6.6;
const MARK_OUTLINE_TILE = 4.2;
const MARK_OUTLINE_INSET = 0.3;

export function MiniMark() {
	return (
		<View aria-hidden className="h-[18px] w-[18px]">
			{[0, 1, 2].map((row) =>
				[0, 1, 2].map((column) => {
					const filled = row === column || row + column === 2;

					return (
						<View
							key={`${row}-${column}`}
							className={
								filled ? "absolute bg-foreground" : "absolute border-foreground"
							}
							style={{
								left: column * MARK_STEP + (filled ? 0 : MARK_OUTLINE_INSET),
								top: row * MARK_STEP + (filled ? 0 : MARK_OUTLINE_INSET),
								width: filled ? MARK_TILE : MARK_OUTLINE_TILE,
								height: filled ? MARK_TILE : MARK_OUTLINE_TILE,
								borderWidth: filled ? 0 : 0.75,
							}}
						/>
					);
				}),
			)}
		</View>
	);
}
