import type { ProgressData } from './backup';
import { passMarkOf } from './mastery';
import { bookmarkKey, stickerKey, type ProgressStore } from './store';

export function memoryStore(): ProgressStore {
	let d: ProgressData = { learners: [], attempts: [], completions: [], bookmarks: [], checkIns: [], stickers: [] };
	const clone = <T>(x: T): T => structuredClone(x);
	return {
		learners: async () => clone(d.learners),
		addLearner: async (l) => void d.learners.push(clone({ ...l, passMark: passMarkOf(l.passMark) })),
		recordAttempt: async (a) => void d.attempts.push(clone(a)),
		completions: async (id) => clone(d.completions.filter((c) => c.learnerId === id)),
		completeLesson: async (c) => {
			d.completions.push(clone(c));
			d.bookmarks = d.bookmarks.filter((b) => bookmarkKey(b) !== bookmarkKey(c));
		},
		bookmark: async (ref) => clone(d.bookmarks.find((b) => bookmarkKey(b) === bookmarkKey(ref))),
		saveBookmark: async (b) => {
			d.bookmarks = [...d.bookmarks.filter((x) => bookmarkKey(x) !== bookmarkKey(b)), clone(b)];
		},
		recordCheckIn: async (c) => {
			d.checkIns.push(clone(c));
			if (c.passed && !d.stickers.some((s) => stickerKey(s) === stickerKey(c)))
				d.stickers.push({ learnerId: c.learnerId, unitId: c.unitId, at: c.at });
		},
		checkIns: async (id) => clone(d.checkIns.filter((c) => c.learnerId === id)),
		stickers: async (id) => clone(d.stickers.filter((s) => s.learnerId === id)),
		exportAll: async () => clone(d),
		importAll: async (data) => void (d = clone(data))
	};
}
