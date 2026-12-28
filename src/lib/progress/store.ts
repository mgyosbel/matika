import type { ProgressData } from './backup';
import type { Attempt, Bookmark, Learner, LessonCompletion } from './progress';

/** Thin persistence adapter; IndexedDB in the browser, in-memory in tests. */
export interface ProgressStore {
	learners(): Promise<Learner[]>;
	addLearner(learner: Learner): Promise<void>;
	recordAttempt(attempt: Attempt): Promise<void>;
	completions(learnerId: string): Promise<LessonCompletion[]>;
	/** Records the completion and clears the Lesson's Bookmark. */
	completeLesson(completion: LessonCompletion): Promise<void>;
	bookmark(learnerId: string, unitId: string, lessonId: string): Promise<Bookmark | undefined>;
	saveBookmark(bookmark: Bookmark): Promise<void>;
	exportAll(): Promise<ProgressData>;
	/** Replaces all stored data. */
	importAll(data: ProgressData): Promise<void>;
}

export const bookmarkKey = (b: Pick<Bookmark, 'learnerId' | 'unitId' | 'lessonId'>) =>
	`${b.learnerId}/${b.unitId}/${b.lessonId}`;
