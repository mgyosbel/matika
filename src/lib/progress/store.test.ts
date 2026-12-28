import { describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { idbStore } from './idb-store';
import { memoryStore } from './memory-store';
import type { ProgressStore } from './store';

const lucia = { id: 'a', name: 'Lucía', avatar: '🦊', createdAt: 1, passMark: 0.8 };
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
	it('stores Check-ins per Learner', async () => {
		const s = make();
		const c = { learnerId: 'a', unitId: 's6', at: 3, correct: 6, total: 8, passed: false };
		await s.recordCheckIn(c);
		expect(await s.checkIns('a')).toEqual([c]);
		expect(await s.checkIns('b')).toEqual([]);
	});
	it("a first pass earns the Unit's Sticker, once", async () => {
		const s = make();
		const c = { learnerId: 'a', unitId: 's6', at: 3, correct: 6, total: 8, passed: false };
		await s.recordCheckIn(c);
		expect(await s.stickers('a')).toEqual([]);
		await s.recordCheckIn({ ...c, at: 5, correct: 8, passed: true });
		await s.recordCheckIn({ ...c, at: 9, correct: 8, passed: true });
		expect(await s.stickers('a')).toEqual([{ learnerId: 'a', unitId: 's6', at: 5 }]);
		expect(await s.stickers('b')).toEqual([]);
	});
	it('clamps an out-of-range Pass mark when saving a Learner', async () => {
		const s = make();
		await s.addLearner({ ...lucia, passMark: 0.1 });
		expect((await s.learners())[0].passMark).toBe(0.5);
	});
	it('exports everything and import replaces it', async () => {
		const s = make();
		await s.addLearner(lucia);
		await s.recordAttempt({ learnerId: 'a', unitId: 's6', lessonId: 'l1', step: 1, answer: 3, correct: false, mistake: 'forgot-to-reduce', at: 2 });
		await s.recordCheckIn({ learnerId: 'a', unitId: 's6', at: 3, correct: 8, total: 8, passed: true });
		const snapshot = await s.exportAll();
		expect(snapshot.checkIns).toHaveLength(1);
		expect(snapshot.attempts).toHaveLength(1);
		expect(snapshot.stickers).toEqual([{ learnerId: 'a', unitId: 's6', at: 3 }]);
		const other = make();
		await other.addLearner({ ...lucia, id: 'z' });
		await other.importAll(snapshot);
		expect(await other.exportAll()).toEqual(snapshot);
	});
}

describe('memoryStore', () => contract(memoryStore));

let n = 0;
describe('idbStore', () => contract(() => idbStore(`test-${n++}`, new IDBFactory())));

describe('idbStore upgrade from version 1', () => {
	it('keeps old Learners, gives them the default Pass mark and adds Check-ins', async () => {
		const factory = new IDBFactory();
		await new Promise<void>((resolve) => {
			const r = factory.open('old', 1);
			r.onupgradeneeded = () => {
				const db = r.result;
				db.createObjectStore('learners', { keyPath: 'id' }).put({ id: 'a', name: 'Lucía', avatar: '🦊', createdAt: 1 });
				db.createObjectStore('attempts', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
				db.createObjectStore('completions', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
				db.createObjectStore('bookmarks');
			};
			r.onsuccess = () => (r.result.close(), resolve());
		});
		const s = idbStore('old', factory);
		expect(await s.learners()).toEqual([lucia]);
		expect(await s.checkIns('a')).toEqual([]);
		expect(await s.stickers('a')).toEqual([]);
	});
});

describe('idbStore upgrade from version 2', () => {
	it('earns Stickers for Check-ins passed before they were saved', async () => {
		const factory = new IDBFactory();
		await new Promise<void>((resolve) => {
			const r = factory.open('v2', 2);
			r.onupgradeneeded = () => {
				const db = r.result;
				db.createObjectStore('learners', { keyPath: 'id' }).put(lucia);
				db.createObjectStore('attempts', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
				db.createObjectStore('completions', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
				db.createObjectStore('bookmarks');
				const c = db.createObjectStore('checkIns', { autoIncrement: true });
				c.createIndex('learnerId', 'learnerId');
				c.add({ learnerId: 'a', unitId: 's6', at: 3, correct: 2, total: 8, passed: false });
				c.add({ learnerId: 'a', unitId: 's6', at: 5, correct: 8, total: 8, passed: true });
			};
			r.onsuccess = () => (r.result.close(), resolve());
		});
		const s = idbStore('v2', factory);
		expect(await s.stickers('a')).toEqual([{ learnerId: 'a', unitId: 's6', at: 5 }]);
		expect(await s.checkIns('a')).toHaveLength(2);
	});
});
