import { describe, expect, it } from 'vitest';
import { addSameKey } from '$lib/math/fraction-add-same';
import { checkInF6a, unitF6a } from './f6a';

describe('Unit F6a', () => {
	it('has 4 lessons fading from explore to paper', () => {
		const u = unitF6a(100);
		expect(u.id).toBe('f6a');
		expect(u.lessons).toHaveLength(4);
		expect(u.lessons[0].steps[0].kind).toBe('explore');
		expect(u.lessons[3].steps.some((s) => s.kind === 'practice' && s.support === 'paper')).toBe(true);
	});

	it('generates 8 unique Check-in problems', () => {
		const items = checkInF6a(200);
		expect(items).toHaveLength(8);
		const keys = new Set(items.map(addSameKey));
		expect(keys.size).toBe(8);
	});
});
