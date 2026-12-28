import { describe, expect, it } from 'vitest';
import { SURVEYS } from '$lib/math/data';
import { ICON_IDS, ICONS } from './icons';

describe('icons', () => {
	it('draws every icon a survey category names, each differently', () => {
		for (const s of Object.values(SURVEYS))
			for (const c of s.categories) expect(ICON_IDS).toContain(c.icon);
		const drawings = ICON_IDS.map((id) => JSON.stringify(ICONS[id]));
		expect(new Set(drawings).size).toBe(ICON_IDS.length);
	});
});
