import { BUCKET_MAX } from '$lib/math/mass';

/** Words beside the jug's 4 marks: Guided names the cuarto and the medio; the top is always 1 l. */
export const jugLabels = (guided: boolean): (string | null)[] => (guided ? ['un cuarto', 'medio', null, '1\u00a0l'] : [null, null, null, '1\u00a0l']);

/** Numbers beside the bucket's marks: every litre when Guided, else every other one. */
export const bucketLabels = (guided: boolean): (string | null)[] =>
	Array.from({ length: BUCKET_MAX }, (_, i) => (guided || (i + 1) % 2 === 0 ? String(i + 1) : null));

/**
 * Vessel geometry, in the Vessel SVG's units. Both the jug and the bucket have vertical walls from
 * `X0` to `X1` up to their top mark, so marks evenly spaced in height are equal by volume.
 */
export const VESSEL = { X0: 60, X1: 150, BOTTOM: 200, TOP: 50 } as const;
export type VesselKind = 'jug' | 'bucket';

/** The height of mark `i` of `marks` (0 is the bottom). */
export const markY = (marks: number, i: number) => VESSEL.BOTTOM - ((VESSEL.BOTTOM - VESSEL.TOP) * i) / marks;

/** The walls as [x at the top mark, x at the bottom], left then right. */
export const vesselWalls = (kind: VesselKind): [[number, number], [number, number]] => {
	void kind;
	return [
		[VESSEL.X0, VESSEL.X0],
		[VESSEL.X1, VESSEL.X1]
	];
};

/** The outline (with a spout or a rim above the top mark) and the handle. */
export function vesselShape(kind: VesselKind): { outline: string; handle: string } {
	const [[l], [r]] = vesselWalls(kind);
	const { BOTTOM } = VESSEL;
	return kind === 'jug'
		? { outline: `M${l} 20 L${r + 14} 20 L${r} 40 L${r} ${BOTTOM} L${l} ${BOTTOM} Z`, handle: `M${l} 60 C${l - 40} 60 ${l - 40} 150 ${l} 150` }
		: {
				outline: `M${l - 6} 24 L${r + 6} 24 M${l} 24 L${r} 24 L${r} ${BOTTOM} L${l} ${BOTTOM} Z`,
				handle: `M${l - 6} 24 C${l - 6} -20 ${r + 6} -20 ${r + 6} 24`
			};
}

/** The water up to mark `filled`: the same box as the walls, inset by `inset` so it fills them. */
export function waterPath(kind: VesselKind, marks: number, filled: number, inset = 2): string {
	if (filled <= 0) return '';
	const [[l], [r]] = vesselWalls(kind);
	const y = markY(marks, filled);
	return `M${l + inset} ${y} L${r - inset} ${y} L${r - inset} ${VESSEL.BOTTOM - inset} L${l + inset} ${VESSEL.BOTTOM - inset} Z`;
}
