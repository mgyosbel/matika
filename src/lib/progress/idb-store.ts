import type { ProgressData } from './backup';
import { bookmarkKey, type ProgressStore } from './store';

const STORES = ['learners', 'attempts', 'completions', 'bookmarks'] as const;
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
	const r = factory.open(name, 1);
	r.onupgradeneeded = () => {
		const db = r.result;
		db.createObjectStore('learners', { keyPath: 'id' });
		db.createObjectStore('attempts', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
		db.createObjectStore('completions', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
		db.createObjectStore('bookmarks');
	};
	return req(r);
}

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
		learners: () => all('learners'),
		addLearner: (l) => run(['learners'], 'readwrite', (tx) => void tx.objectStore('learners').put(l)),
		recordAttempt: (a) => run(['attempts'], 'readwrite', (tx) => void tx.objectStore('attempts').add(a)),
		completions: (id) =>
			run(['completions'], 'readonly', (tx) => req(tx.objectStore('completions').index('learnerId').getAll(id))),
		completeLesson: (c) =>
			run(['completions', 'bookmarks'], 'readwrite', (tx) => {
				tx.objectStore('completions').add(c);
				tx.objectStore('bookmarks').delete(bookmarkKey(c));
			}),
		bookmark: (learnerId, unitId, lessonId) =>
			run(['bookmarks'], 'readonly', (tx) =>
				req(tx.objectStore('bookmarks').get(bookmarkKey({ learnerId, unitId, lessonId })))
			),
		saveBookmark: (b) => run(['bookmarks'], 'readwrite', (tx) => void tx.objectStore('bookmarks').put(b, bookmarkKey(b))),
		exportAll: async () => {
			const [learners, attempts, completions, bookmarks] = await Promise.all(STORES.map((s) => all(s)));
			return { learners, attempts, completions, bookmarks } as ProgressData;
		},
		importAll: (data) =>
			run([...STORES], 'readwrite', (tx) => {
				for (const s of STORES) tx.objectStore(s).clear();
				for (const l of data.learners) tx.objectStore('learners').put(l);
				for (const a of data.attempts) tx.objectStore('attempts').add(a);
				for (const c of data.completions) tx.objectStore('completions').add(c);
				for (const b of data.bookmarks) tx.objectStore('bookmarks').put(b, bookmarkKey(b));
			})
	};
}
