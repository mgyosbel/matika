import { BUCKET_MAX } from '$lib/math/mass';

/** Words beside the jug's 4 marks: Guided names the cuarto and the medio; the top is always 1 l. */
export const jugLabels = (guided: boolean): (string | null)[] => (guided ? ['un cuarto', 'medio', null, '1\u00a0l'] : [null, null, null, '1\u00a0l']);

/** Numbers beside the bucket's marks: every litre when Guided, else every other one. */
export const bucketLabels = (guided: boolean): (string | null)[] =>
	Array.from({ length: BUCKET_MAX }, (_, i) => (guided || (i + 1) % 2 === 0 ? String(i + 1) : null));
