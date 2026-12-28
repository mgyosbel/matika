import { describe, expect, it } from 'vitest';
import { BAG_INSIDE, BALL_R, ballLayout, MAX_BALLS } from './bag-layout';

describe('ballLayout', () => {
	it('keeps every ball inside the bag, without overlaps, up to MAX_BALLS', () => {
		for (let n = 1; n <= MAX_BALLS; n++) {
			const ps = ballLayout(n);
			for (const { x, y } of ps) {
				expect(x - BALL_R).toBeGreaterThanOrEqual(BAG_INSIDE.left);
				expect(x + BALL_R).toBeLessThanOrEqual(BAG_INSIDE.right);
				expect(y - BALL_R).toBeGreaterThanOrEqual(BAG_INSIDE.top);
				expect(y + BALL_R).toBeLessThanOrEqual(BAG_INSIDE.bottom);
			}
			for (let i = 0; i < n; i++)
				for (let j = i + 1; j < n; j++) expect(Math.hypot(ps[i].x - ps[j].x, ps[i].y - ps[j].y)).toBeGreaterThanOrEqual(2 * BALL_R);
		}
	});
});
