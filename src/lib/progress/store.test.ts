import { describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { idbStore } from './idb-store';
import { memoryStore } from './memory-store';
import type { ProgressStore } from './store';

const lucia = { id: 'a', name: 'Lucía', avatar: '🦊', createdAt: 1 };
const bm = { learnerId: 'a', unitId: 's6', lessonId: 'l1', step: 2, seed: 7, savedAt: 4 };

function contract(make: () => ProgressStore) {
	it('stores Learners', async () => {
		const s = make();
		await s.addLearner(lucia);
		expect(await s.learners()).toEqual([lucia]);
	});
	it('keeps one Bookmark per Learner and Lesson', async () => {
		const s = make();
		await s.saveBookmark(bm);
		await s.saveBookmark({ ...bm, step: 5 });
		expect(await s.bookmark({ learnerId: 'a', unitId: 's6', lessonId: 'l1' })).toEqual({ ...bm, step: 5 });
		expect(await s.bookmark({ learnerId: 'b', unitId: 's6', lessonId: 'l1' })).toBeUndefined();
	});
	it('completing a Lesson records it and clears its Bookmark', async () => {
		const s = make();
		await s.saveBookmark(bm);
		await s.completeLesson({ learnerId: 'a', unitId: 's6', lessonId: 'l1', at: 9 });
		expect(await s.bookmark({ learnerId: 'a', unitId: 's6', lessonId: 'l1' })).toBeUndefined();
		expect(await s.completions('a')).toEqual([{ learnerId: 'a', unitId: 's6', lessonId: 'l1', at: 9 }]);
		expect(await s.completions('b')).toEqual([]);
	});
	it('exports everything and import replaces it', async () => {
		const s = make();
		await s.addLearner(lucia);
		await s.recordAttempt({ learnerId: 'a', unitId: 's6', lessonId: 'l1', step: 1, answer: 3, correct: false, mistake: 'forgot-to-reduce', at: 2 });
		const snapshot = await s.exportAll();
		expect(snapshot.attempts).toHaveLength(1);
		const other = make();
		await other.addLearner({ ...lucia, id: 'z' });
		await other.importAll(snapshot);
		expect(await other.exportAll()).toEqual(snapshot);
	});
}

describe('memoryStore', () => contract(memoryStore));

let n = 0;
describe('idbStore', () => contract(() => idbStore(`test-${n++}`, new IDBFactory())));
