import { describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { parseBackup, toBackup } from './backup';
import { idbStore } from './idb-store';
import { memoryStore } from './memory-store';
import type { ProgressStore } from './store';

const lucia = { id: 'a', name: 'Lucía', avatar: '🦊', createdAt: 1, passMark: 0.8, narration: true, sounds: true, unlocked: [] as string[] };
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
	it('updates a Learner in place', async () => {
		const s = make();
		await s.addLearner(lucia);
		await s.updateLearner({ ...lucia, name: 'Lu', passMark: 0.9, sounds: false, unlocked: ['s7a'] });
		expect(await s.learners()).toEqual([{ ...lucia, name: 'Lu', passMark: 0.9, sounds: false, unlocked: ['s7a'] }]);
	});
	it("deleting a Learner removes them and all their progress, keeping others'", async () => {
		const s = make();
		await s.addLearner(lucia);
		await s.addLearner({ ...lucia, id: 'b' });
		for (const learnerId of ['a', 'b']) {
			await s.recordAttempt({ learnerId, unitId: 's6', lessonId: 'l1', step: 1, answer: 3, correct: true, mistake: null, at: 2 });
			await s.completeLesson({ learnerId, unitId: 's6', lessonId: 'l1', at: 3 });
			await s.saveBookmark({ ...bm, learnerId, lessonId: 'l2' });
			await s.recordCheckIn({ learnerId, unitId: 's6', at: 4, correct: 8, total: 8, passed: true });
		}
		await s.deleteLearner('a');
		const all = await s.exportAll();
		expect(all.learners.map((l) => l.id)).toEqual(['b']);
		for (const list of [all.attempts, all.completions, all.bookmarks, all.checkIns, all.stickers])
			expect(list.map((x) => x.learnerId)).toEqual(['b']);
	});
	it('keeps the PIN apart from progress: not exported, kept on import', async () => {
		const s = make();
		expect(await s.pin()).toBeUndefined();
		await s.savePin({ salt: 's', hash: 'h' });
		expect(await s.pin()).toEqual({ salt: 's', hash: 'h' });
		await s.importAll(await s.exportAll());
		expect(await s.pin()).toEqual({ salt: 's', hash: 'h' });
		expect(JSON.stringify(await s.exportAll())).not.toContain('"hash"');
		await s.savePin(undefined);
		expect(await s.pin()).toBeUndefined();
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

describe('idbStore upgrade from version 3', () => {
	it('gives Learners default settings and adds the PIN store', async () => {
		const factory = new IDBFactory();
		await new Promise<void>((resolve) => {
			const r = factory.open('v3', 3);
			r.onupgradeneeded = () => {
				const db = r.result;
				db.createObjectStore('learners', { keyPath: 'id' }).put({ id: 'a', name: 'Lucía', avatar: '🦊', createdAt: 1, passMark: 0.8 });
				db.createObjectStore('attempts', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
				db.createObjectStore('completions', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
				db.createObjectStore('bookmarks');
				db.createObjectStore('checkIns', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
				db.createObjectStore('stickers').createIndex('learnerId', 'learnerId');
			};
			r.onsuccess = () => (r.result.close(), resolve());
		});
		const s = idbStore('v3', factory);
		expect(await s.learners()).toEqual([lucia]);
		expect(await s.pin()).toBeUndefined();
		await s.savePin({ salt: 's', hash: 'h' });
		expect(await s.pin()).toEqual({ salt: 's', hash: 'h' });
	});
});

describe('idbStore upgrade from version 4', () => {
	it('keeps numeric answers and stores richer ones alongside', async () => {
		const factory = new IDBFactory();
		const old = { learnerId: 'a', unitId: 's6', lessonId: 'l1', step: 1, answer: 25, correct: true, mistake: null, at: 2 };
		await new Promise<void>((resolve) => {
			const r = factory.open('v4', 4);
			r.onupgradeneeded = () => {
				const db = r.result;
				db.createObjectStore('learners', { keyPath: 'id' }).put(lucia);
				const a = db.createObjectStore('attempts', { autoIncrement: true });
				a.createIndex('learnerId', 'learnerId');
				a.add(old);
				// Not JSON-safe: the upgrade keeps the Attempt with a null answer, so it can still be exported.
				a.add({ ...old, step: 9, answer: undefined, correct: false, mistake: 'forgot-to-reduce' });
				db.createObjectStore('completions', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
				db.createObjectStore('bookmarks');
				db.createObjectStore('checkIns', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
				db.createObjectStore('stickers').createIndex('learnerId', 'learnerId');
				db.createObjectStore('settings');
			};
			r.onsuccess = () => (r.result.close(), resolve());
		});
		const s = idbStore('v4', factory);
		const rich = { ...old, step: 2, answer: { hour: 75, minute: 180 }, at: 3 };
		await s.recordAttempt(rich);
		const kept = { ...old, step: 9, answer: null, correct: false, mistake: 'forgot-to-reduce' };
		const all = await s.exportAll();
		expect(all.attempts).toEqual([old, kept, rich]);
		expect(parseBackup(toBackup(all, 1))).toEqual({ ok: true, data: all });
	});
});
