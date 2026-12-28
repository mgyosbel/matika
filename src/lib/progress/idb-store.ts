import type { ProgressData } from './backup';
import { DEFAULT_PASS_MARK } from './mastery';
import type { Learner } from './progress';
import { bookmarkKey, type ProgressStore } from './store';

const STORES = ['learners', 'attempts', 'completions', 'bookmarks', 'checkIns'] as const;
type StoreName = (typeof STORES)[number];

function req<T>(r: IDBRequest<T>): Promise<T> {
	return new Promise((resolve, reject) => {
		r.onsuccess = () => resolve(r.result);
		r.onerror = () => reject(r.error);
	});
}

function done(tx: IDBTransaction): Promise<void> {
	return new Promise((resolve, reject) => {
		tx.oncomplete = () => resolve();
		tx.onerror = tx.onabort = () => reject(tx.error);
	});
}

function open(name: string, factory: IDBFactory): Promise<IDBDatabase> {
	const r = factory.open(name, 2);
	r.onupgradeneeded = (e) => {
		const db = r.result;
		if (e.oldVersion < 1) {
			db.createObjectStore('learners', { keyPath: 'id' });
			db.createObjectStore('attempts', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
			db.createObjectStore('completions', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
			db.createObjectStore('bookmarks');
		}
		if (e.oldVersion < 2) db.createObjectStore('checkIns', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
	};
	return req(r);
}

// Learners saved before Pass marks existed (database version 1) get the default on read.
const withPassMark = (l: Learner): Learner => ({ ...l, passMark: l.passMark ?? DEFAULT_PASS_MARK });

/** ProgressStore over IndexedDB (ADR 0002: local-only storage). */
export function idbStore(name = 'matika', factory: IDBFactory = indexedDB): ProgressStore {
	const db = open(name, factory);
	const run = async <T>(names: StoreName[], mode: IDBTransactionMode, fn: (tx: IDBTransaction) => Promise<T> | T) => {
		const tx = (await db).transaction(names, mode);
		const result = await fn(tx);
		await done(tx);
		return result;
	};
	const all = <T>(store: StoreName) => run([store], 'readonly', (tx) => req(tx.objectStore(store).getAll()) as Promise<T[]>);

	return {
		learners: async () => (await all<Learner>('learners')).map(withPassMark),
		addLearner: (l) => run(['learners'], 'readwrite', (tx) => void tx.objectStore('learners').put(l)),
		recordAttempt: (a) => run(['attempts'], 'readwrite', (tx) => void tx.objectStore('attempts').add(a)),
		completions: (id) =>
			run(['completions'], 'readonly', (tx) => req(tx.objectStore('completions').index('learnerId').getAll(id))),
		completeLesson: (c) =>
			run(['completions', 'bookmarks'], 'readwrite', (tx) => {
				tx.objectStore('completions').add(c);
				tx.objectStore('bookmarks').delete(bookmarkKey(c));
			}),
		bookmark: (ref) => run(['bookmarks'], 'readonly', (tx) => req(tx.objectStore('bookmarks').get(bookmarkKey(ref)))),
		saveBookmark: (b) => run(['bookmarks'], 'readwrite', (tx) => void tx.objectStore('bookmarks').put(b, bookmarkKey(b))),
		recordCheckIn: (c) => run(['checkIns'], 'readwrite', (tx) => void tx.objectStore('checkIns').add(c)),
		checkIns: (id) => run(['checkIns'], 'readonly', (tx) => req(tx.objectStore('checkIns').index('learnerId').getAll(id))),
		exportAll: async () => {
			const [learners, attempts, completions, bookmarks, checkIns] = await Promise.all(STORES.map((s) => all(s)));
			return { learners: (learners as Learner[]).map(withPassMark), attempts, completions, bookmarks, checkIns } as ProgressData;
		},
		importAll: (data) =>
			run([...STORES], 'readwrite', (tx) => {
				for (const s of STORES) tx.objectStore(s).clear();
				for (const l of data.learners) tx.objectStore('learners').put(l);
				for (const a of data.attempts) tx.objectStore('attempts').add(a);
				for (const c of data.completions) tx.objectStore('completions').add(c);
				for (const b of data.bookmarks) tx.objectStore('bookmarks').put(b, bookmarkKey(b));
				for (const c of data.checkIns) tx.objectStore('checkIns').add(c);
			})
	};
}
