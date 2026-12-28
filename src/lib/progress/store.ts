import type { ProgressData } from './backup';
import type { CheckIn, Sticker } from './mastery';
import type { StoredPin } from './pin';
import type { Attempt, Bookmark, Learner, LessonCompletion, LessonRef } from './progress';

/** Thin persistence adapter; IndexedDB in the browser, in-memory in tests. */
export interface ProgressStore {
	learners(): Promise<Learner[]>;
	addLearner(learner: Learner): Promise<void>;
	updateLearner(learner: Learner): Promise<void>;
	/** Removes the Learner and all their progress. */
	deleteLearner(learnerId: string): Promise<void>;
	recordAttempt(attempt: Attempt): Promise<void>;
	completions(learnerId: string): Promise<LessonCompletion[]>;
	/** Records the completion and clears the Lesson's Bookmark. */
	completeLesson(completion: LessonCompletion): Promise<void>;
	bookmark(lesson: LessonRef): Promise<Bookmark | undefined>;
	saveBookmark(bookmark: Bookmark): Promise<void>;
	/** Records the Check-in; a first pass of the Unit also earns its Sticker. */
	recordCheckIn(checkIn: CheckIn): Promise<void>;
	checkIns(learnerId: string): Promise<CheckIn[]>;
	stickers(learnerId: string): Promise<Sticker[]>;
	exportAll(): Promise<ProgressData>;
	/** Replaces all stored progress; the Parent PIN is kept. */
	importAll(data: ProgressData): Promise<void>;
	/** The Parent PIN; device-only, never in a Backup. */
	pin(): Promise<StoredPin | undefined>;
	savePin(pin: StoredPin | undefined): Promise<void>;
}

export const bookmarkKey = (b: LessonRef) =>
	`${b.learnerId}/${b.unitId}/${b.lessonId}`;

export const stickerKey = (s: { learnerId: string; unitId: string }) => `${s.learnerId}/${s.unitId}`;

/** The first passed Check-in per Learner and Unit becomes that Unit's Sticker. */
export function stickersFrom(checkIns: CheckIn[]): Sticker[] {
	const first = new Map<string, Sticker>();
	for (const c of [...checkIns].sort((a, b) => a.at - b.at))
		if (c.passed && !first.has(stickerKey(c))) first.set(stickerKey(c), { learnerId: c.learnerId, unitId: c.unitId, at: c.at });
	return [...first.values()];
}
