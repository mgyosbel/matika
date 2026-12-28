/** A Learner profile: a name and an avatar, no password (ADR 0002: local only). */
export type Learner = { id: string; name: string; avatar: string; createdAt: number };

/** One graded answer on a Practice Step. */
export type Attempt = {
	learnerId: string;
	unitId: string;
	lessonId: string;
	step: number;
	answer: number;
	correct: boolean;
	mistake: string | null;
	at: number;
};

export type LessonCompletion = { learnerId: string; unitId: string; lessonId: string; at: number };

/** Where a Learner left a Lesson mid-way; `seed` regenerates the same problems. */
export type Bookmark = {
	learnerId: string;
	unitId: string;
	lessonId: string;
	step: number;
	seed: number;
	savedAt: number;
};

export type UnitStatus = 'not-started' | 'in-progress' | 'completed';

export const RESUME_WINDOW_MS = 24 * 60 * 60 * 1000;

export function unitStatus(
	unit: { id: string; lessons: { id: string }[] },
	completions: { unitId: string; lessonId: string }[],
	bookmarks: Bookmark[] = [],
	now = 0
): UnitStatus {
	const resumable = bookmarks.some((b) => b.unitId === unit.id && resumeStep(b, now) !== null);
	const done = new Set(completions.filter((c) => c.unitId === unit.id).map((c) => c.lessonId));
	if (unit.lessons.length > 0 && unit.lessons.every((l) => done.has(l.id))) return 'completed';
	return done.size > 0 || resumable ? 'in-progress' : 'not-started';
}

/** Same Step within 24 h, otherwise null (restart the Lesson). */
export function resumeStep(bookmark: Bookmark | undefined, now: number): { step: number; seed: number } | null {
	if (!bookmark) return null;
	const age = now - bookmark.savedAt;
	if (age < 0 || age >= RESUME_WINDOW_MS) return null;
	return { step: bookmark.step, seed: bookmark.seed };
}
