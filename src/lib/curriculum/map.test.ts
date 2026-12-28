import { describe, expect, it } from 'vitest';
import { memoryStore } from '$lib/progress/memory-store';
import { lessonPath, learnerMap, checkInPath, unitPath } from './map';

describe('learnerMap', () => {
	it('shows S6 as started from a fresh Bookmark, and S7a locked behind it', async () => {
		const store = memoryStore();
		await store.saveBookmark({ learnerId: 'a', unitId: 's6', lessonId: 's6-l1', step: 2, seed: 1, savedAt: 1000 });
		const map = await learnerMap(store, 'a', 2000);
		expect(map.statuses.s6).toBe('in-progress');
		expect(map.statuses.s7a).toBe('locked');
		expect(map.next).toEqual({ kind: 'lesson', unitId: 's6', lessonId: 's6-l1' });
	});

	it('shows a new Learner S6 as available', async () => {
		expect((await learnerMap(memoryStore(), 'a', 0)).statuses.s6).toBe('available');
	});
});

describe('paths', () => {
	it('nests Lessons and the Reto under their Topic and Unit', () => {
		expect(unitPath('s7a')).toBe('/tema/suma-y-resta/s7a');
		expect(lessonPath('s6', 's6-l1')).toBe('/tema/suma-y-resta/s6/l1');
		expect(checkInPath('s6')).toBe('/tema/suma-y-resta/s6/reto');
	});
});
