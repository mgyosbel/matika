import type { ProgressData } from './backup';
import type { CheckIn } from './mastery';
import type { Attempt, Bookmark, Learner, LessonCompletion, LessonRef } from './progress';

/** Thin persistence adapter; IndexedDB in the browser, in-memory in tests. */
export interface ProgressStore {
	learners(): Promise<Learner[]>;
	addLearner(learner: Learner): Promise<void>;
	recordAttempt(attempt: Attempt): Promise<void>;
	completions(learnerId: string): Promise<LessonCompletion[]>;
	/** Records the completion and clears the Lesson's Bookmark. */
	completeLesson(completion: LessonCompletion): Promise<void>;
	bookmark(lesson: LessonRef): Promise<Bookmark | undefined>;
	saveBookmark(bookmark: Bookmark): Promise<void>;
	recordCheckIn(checkIn: CheckIn): Promise<void>;
	checkIns(learnerId: string): Promise<CheckIn[]>;
	exportAll(): Promise<ProgressData>;
	/** Replaces all stored data. */
	importAll(data: ProgressData): Promise<void>;
}

export const bookmarkKey = (b: LessonRef) =>
	`${b.learnerId}/${b.unitId}/${b.lessonId}`;
