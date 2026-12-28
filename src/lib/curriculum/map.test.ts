import { describe, expect, it } from 'vitest';
import { learnerOf } from '$lib/progress/learner';
import { memoryStore } from '$lib/progress/memory-store';
import { lessonPath, skillTree, checkInPath, unitPath } from './map';

describe('skillTree', () => {
	it('shows S6 as started from a fresh Bookmark, and S7a locked behind it', async () => {
		const store = memoryStore();
		await store.saveBookmark({ learnerId: 'a', unitId: 's6', lessonId: 's6-l1', step: 2, seed: 1, savedAt: 1000 });
		const map = await skillTree(store, 'a', 2000);
		expect(map.statuses.s6).toBe('in-progress');
		expect(map.statuses.s7a).toBe('locked');
		expect(map.next).toEqual({ kind: 'lesson', unitId: 's6', lessonId: 's6-l1' });
	});

	it("opens S7a when the Parent unlocks it by hand, for that Learner only", async () => {
		const store = memoryStore();
		await store.addLearner(learnerOf({ id: 'a', name: 'Lucía', avatar: '🦊', createdAt: 1, unlocked: ['s7a'] }));
		await store.addLearner(learnerOf({ id: 'b', name: 'Pablo', avatar: '🐼', createdAt: 1 }));
		expect((await skillTree(store, 'a', 0)).statuses.s7a).toBe('available');
		expect((await skillTree(store, 'b', 0)).statuses.s7a).toBe('locked');
	});

	it('sends a fresh Learner to N1, the first Unit of the tree', async () => {
		expect((await skillTree(memoryStore(), 'a', 0)).next).toEqual({ kind: 'lesson', unitId: 'n1', lessonId: 'n1-l1' });
	});

	it('shows a new Learner S6 as available', async () => {
		expect((await skillTree(memoryStore(), 'a', 0)).statuses.s6).toBe('available');
	});
});

describe('paths', () => {
	it('nests Lessons and the Reto under their Topic and Unit', () => {
		expect(unitPath('s7a')).toBe('/tema/suma-y-resta/s7a');
		expect(lessonPath('s6', 's6-l1')).toBe('/tema/suma-y-resta/s6/l1');
		expect(checkInPath('s6')).toBe('/tema/suma-y-resta/s6/reto');
	});
});
