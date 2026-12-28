/** The bag's outline in its SVG (Bag.svelte) and the box every ball must sit inside, clear of the curved sides and the neck. */
export const BAG_PATH = 'M50 84 C18 125 14 252 52 264 L268 264 C306 252 302 125 270 84 C240 70 80 70 50 84 Z';
export const BAG_INSIDE = { left: 40, right: 280, top: 100, bottom: 262 };
export const BALL_R = 26;
export const MAX_BALLS = 8;
const PER_ROW = 4;

/** Centres of n balls (n ≤ MAX_BALLS), in rows of 4 from the bottom of the bag, each row centred. */
export function ballLayout(n: number): { x: number; y: number }[] {
	return Array.from({ length: n }, (_, i) => {
		const row = Math.floor(i / PER_ROW);
		const inRow = Math.min(PER_ROW, n - row * PER_ROW);
		const col = i % PER_ROW;
		return { x: 160 + (col - (inRow - 1) / 2) * (2 * BALL_R + 10), y: 230 - row * (2 * BALL_R + 8) };
	});
}
