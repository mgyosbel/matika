import type { ProgressData } from './backup';
import { isAnswer } from '$lib/engine/types';
import { learnerOf } from './learner';
import type { CheckIn, Sticker } from './mastery';
import type { StoredPin } from './pin';
import type { Learner } from './progress';
import { bookmarkKey, stickerKey, stickersFrom, type ProgressStore } from './store';

const STORES = ['learners', 'attempts', 'completions', 'bookmarks', 'checkIns', 'stickers'] as const;
/** Device settings outside progress, such as the Parent PIN; never exported. */
const SETTINGS = 'settings';
type StoreName = (typeof STORES)[number] | typeof SETTINGS;
const BY_LEARNER = ['attempts', 'completions', 'checkIns', 'stickers'] as const;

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
	const r = factory.open(name, 5);
	r.onupgradeneeded = (e) => {
		const db = r.result;
		if (e.oldVersion < 1) {
			db.createObjectStore('learners', { keyPath: 'id' });
			db.createObjectStore('attempts', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
			db.createObjectStore('completions', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
			db.createObjectStore('bookmarks');
		}
		if (e.oldVersion < 2) db.createObjectStore('checkIns', { autoIncrement: true }).createIndex('learnerId', 'learnerId');
		if (e.oldVersion < 3) {
			const stickers = db.createObjectStore('stickers');
			stickers.createIndex('learnerId', 'learnerId');
			// Passes recorded before Stickers were saved earn theirs now.
			const old = r.transaction!.objectStore('checkIns').getAll();
			old.onsuccess = () => {
				for (const s of stickersFrom(old.result as CheckIn[])) stickers.put(s, stickerKey(s));
			};
		}
		// v4: Learner settings get their defaults on read; the PIN lives in its own store.
		if (e.oldVersion < 4) db.createObjectStore(SETTINGS);
		// v5: answers may be any JSON value (ADR 0004). Whole numbers stay as they are; an answer that
		// isn't JSON-safe can't be in a Backup, so it becomes null and the rest of its Attempt is kept.
		if (e.oldVersion >= 1 && e.oldVersion < 5) {
			const cursor = r.transaction!.objectStore('attempts').openCursor();
			cursor.onsuccess = () => {
				const c = cursor.result;
				if (!c) return;
				const a = c.value as { answer?: unknown };
				if (!isAnswer(a.answer)) c.update({ ...a, answer: null });
				c.continue();
			};
		}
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
		learners: async () => (await all<Learner>('learners')).map(learnerOf),
		addLearner: (l) => run(['learners'], 'readwrite', (tx) => void tx.objectStore('learners').put(learnerOf(l))),
		updateLearner: (l) => run(['learners'], 'readwrite', (tx) => void tx.objectStore('learners').put(learnerOf(l))),
		deleteLearner: (id) =>
			run([...STORES], 'readwrite', async (tx) => {
				tx.objectStore('learners').delete(id);
				for (const s of BY_LEARNER) {
					const index = tx.objectStore(s).index('learnerId');
					for (const key of await req(index.getAllKeys(id))) tx.objectStore(s).delete(key);
				}
				const bookmarks = tx.objectStore('bookmarks');
				for (const key of await req(bookmarks.getAllKeys()))
					if (String(key).startsWith(`${id}/`)) bookmarks.delete(key);
			}),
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
		recordCheckIn: (c) =>
			run(['checkIns', 'stickers'], 'readwrite', async (tx) => {
				tx.objectStore('checkIns').add(c);
				if (!c.passed) return;
				const stickers = tx.objectStore('stickers');
				if ((await req(stickers.count(stickerKey(c)))) === 0)
					stickers.put({ learnerId: c.learnerId, unitId: c.unitId, at: c.at } satisfies Sticker, stickerKey(c));
			}),
		checkIns: (id) => run(['checkIns'], 'readonly', (tx) => req(tx.objectStore('checkIns').index('learnerId').getAll(id))),
		stickers: (id) => run(['stickers'], 'readonly', (tx) => req(tx.objectStore('stickers').index('learnerId').getAll(id))),
		exportAll: async () => {
			const [learners, attempts, completions, bookmarks, checkIns, stickers] = await Promise.all(STORES.map((s) => all(s)));
			return { learners: (learners as Learner[]).map(learnerOf), attempts, completions, bookmarks, checkIns, stickers } as ProgressData;
		},
		importAll: (data) =>
			run([...STORES], 'readwrite', (tx) => {
				for (const s of STORES) tx.objectStore(s).clear();
				for (const l of data.learners) tx.objectStore('learners').put(l);
				for (const a of data.attempts) tx.objectStore('attempts').add(a);
				for (const c of data.completions) tx.objectStore('completions').add(c);
				for (const b of data.bookmarks) tx.objectStore('bookmarks').put(b, bookmarkKey(b));
				for (const c of data.checkIns) tx.objectStore('checkIns').add(c);
				for (const s of data.stickers) tx.objectStore('stickers').put(s, stickerKey(s));
			}),
		pin: () => run([SETTINGS], 'readonly', (tx) => req(tx.objectStore(SETTINGS).get('pin')) as Promise<StoredPin | undefined>),
		savePin: (p) =>
			run([SETTINGS], 'readwrite', (tx) => void (p ? tx.objectStore(SETTINGS).put(p, 'pin') : tx.objectStore(SETTINGS).delete('pin')))
	};
}
