import { describe, expect, it } from 'vitest';
import { resumeStep, unitStatus, RESUME_WINDOW_MS, type Bookmark } from './progress';

const unit = { id: 's6', lessons: [{ id: 'l1' }, { id: 'l2' }] };

describe('unitStatus', () => {
	it('is not started with no completed Lessons', () => {
		expect(unitStatus(unit, [], [], 0)).toBe('not-started');
	});
	it('is in progress when some Lessons are Completed', () => {
		expect(unitStatus(unit, [{ unitId: 's6', lessonId: 'l1' }], [], 0)).toBe('in-progress');
	});
	const fresh: Bookmark = { learnerId: 'a', unitId: 's6', lessonId: 'l1', step: 2, seed: 1, savedAt: 1000 };
	it('is in progress with a resumable Bookmark', () => {
		expect(unitStatus(unit, [], [fresh], 2000)).toBe('in-progress');
	});
	it('ignores a Bookmark older than 24 h', () => {
		expect(unitStatus(unit, [], [fresh], 1000 + RESUME_WINDOW_MS)).toBe('not-started');
	});
	it('ignores Bookmarks from other Units', () => {
		expect(unitStatus(unit, [], [{ ...fresh, unitId: 'x' }], 2000)).toBe('not-started');
	});
	it('is Completed when every Lesson is Completed', () => {
		const done = [
			{ unitId: 's6', lessonId: 'l2' },
			{ unitId: 's6', lessonId: 'l1' },
			{ unitId: 's6', lessonId: 'l1' }
		];
		expect(unitStatus(unit, done, [], 0)).toBe('completed');
	});
	it('ignores completions from other Units', () => {
		expect(unitStatus(unit, [{ unitId: 'x', lessonId: 'l1' }], [], 0)).toBe('not-started');
	});
});

describe('resumeStep', () => {
	const bm: Bookmark = { learnerId: 'a', unitId: 's6', lessonId: 'l1', step: 4, seed: 9, savedAt: 1000 };
	it('resumes the same Step within 24 h', () => {
		expect(resumeStep(bm, 1000 + RESUME_WINDOW_MS - 1)).toEqual({ step: 4, seed: 9 });
	});
	it('restarts the Lesson after 24 h', () => {
		expect(resumeStep(bm, 1000 + RESUME_WINDOW_MS)).toBeNull();
	});
	it('restarts with no Bookmark', () => {
		expect(resumeStep(undefined, 0)).toBeNull();
	});
	it('restarts when the clock went backwards', () => {
		expect(resumeStep(bm, 0)).toBeNull();
	});
	it('is 24 hours', () => {
		expect(RESUME_WINDOW_MS).toBe(86_400_000);
	});
});
