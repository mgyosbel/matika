import { describe, expect, it } from 'vitest';
import {
	CHECK_IN_DELAY_MS,
	DEFAULT_PASS_MARK,
	RECONFIRM_AFTER_MS,
	REVIEW_GRACE_MS,
	continueTarget,
	isValidPassMark,
	passMarkOf,
	passes,
	unitMastery,
	type CheckIn
} from './mastery';

const DAY = 24 * 60 * 60 * 1000;
const unit = { id: 's6', lessons: [{ id: 'l1' }, { id: 'l2' }] };
const done = (at: number, lessonId = 'l1') => ({ unitId: 's6', lessonId, at });
const both = (at: number) => [done(at - 5, 'l1'), done(at, 'l2')];
const checkIn = (at: number, passed: boolean, unitId = 's6'): CheckIn => ({
	learnerId: 'a',
	unitId,
	at,
	correct: passed ? 8 : 2,
	total: 8,
	passed
});

describe('passes', () => {
	it('defaults to an 80% Pass mark', () => {
		expect(DEFAULT_PASS_MARK).toBe(0.8);
		expect(passes(5, 6, DEFAULT_PASS_MARK)).toBe(true);
		expect(passes(4, 6, DEFAULT_PASS_MARK)).toBe(false);
		expect(passes(8, 10, DEFAULT_PASS_MARK)).toBe(true);
	});
	it('uses the Learner’s Pass mark', () => {
		expect(passes(4, 6, 0.6)).toBe(true);
		expect(passes(5, 6, 1)).toBe(false);
	});
	it('never passes an empty Check-in', () => {
		expect(passes(0, 0, 0.8)).toBe(false);
	});
});

describe('unitMastery', () => {
	it('mirrors Lesson progress before the Unit is Completed, with no Check-in ready', () => {
		expect(unitMastery(unit, [], [], 0)).toEqual({ status: 'not-started', checkInReady: false, checkInAt: null });
		expect(unitMastery(unit, [done(1)], [], 10 * DAY)).toMatchObject({ status: 'in-progress', checkInReady: false });
	});
	it('opens the Check-in one day after the last Lesson is Completed', () => {
		const t = 100 * DAY;
		expect(CHECK_IN_DELAY_MS).toBe(DAY);
		expect(unitMastery(unit, both(t), [], t + DAY - 1)).toEqual({ status: 'completed', checkInReady: false, checkInAt: t + DAY });
		expect(unitMastery(unit, both(t), [], t + DAY)).toMatchObject({ status: 'completed', checkInReady: true });
	});
	it('counts a repeated Lesson from its first completion', () => {
		const t = 100 * DAY;
		const c = [...both(t), done(t + 3 * DAY, 'l1')];
		expect(unitMastery(unit, c, [], t + DAY).checkInReady).toBe(true);
	});
	it('is Mastered after passing a Check-in, even as a Test-out with no Lessons', () => {
		expect(unitMastery(unit, [], [checkIn(5, true)], 6)).toEqual({
			status: 'mastered',
			checkInReady: false,
			checkInAt: 5 + RECONFIRM_AFTER_MS
		});
	});
	it('waits a day after a failed Check-in before the next one', () => {
		const t = 100 * DAY;
		const m = unitMastery(unit, both(t - 3 * DAY), [checkIn(t, false)], t + 1);
		expect(m).toEqual({ status: 'completed', checkInReady: false, checkInAt: t + DAY });
	});
	it('a failed Test-out leaves the Unit as it was', () => {
		expect(unitMastery(unit, [], [checkIn(5, false)], 6).status).toBe('not-started');
	});
	it('asks for re-confirmation about a week after Mastered', () => {
		expect(RECONFIRM_AFTER_MS).toBe(7 * DAY);
		const m = unitMastery(unit, [], [checkIn(0, true)], 7 * DAY);
		expect(m).toEqual({ status: 'mastered', checkInReady: true, checkInAt: 7 * DAY });
	});
	it('fades to Needs review when the re-confirmation is not done in time', () => {
		const late = RECONFIRM_AFTER_MS + REVIEW_GRACE_MS;
		expect(unitMastery(unit, [], [checkIn(0, true)], late - 1).status).toBe('mastered');
		expect(unitMastery(unit, [], [checkIn(0, true)], late)).toEqual({ status: 'needs-review', checkInReady: true, checkInAt: 7 * DAY });
	});
	it('is Needs review after failing a later Check-in, never re-locked', () => {
		const m = unitMastery(unit, both(0), [checkIn(DAY, true), checkIn(8 * DAY, false)], 8 * DAY + 1);
		expect(m).toEqual({ status: 'needs-review', checkInReady: false, checkInAt: 9 * DAY });
	});
	it('a pass after Needs review masters again', () => {
		const m = unitMastery(unit, [], [checkIn(0, true), checkIn(8 * DAY, false), checkIn(9 * DAY, true)], 9 * DAY + 1);
		expect(m).toMatchObject({ status: 'mastered', checkInAt: 16 * DAY });
	});
	it('ignores Check-ins of other Units and order of records', () => {
		const m = unitMastery(unit, [], [checkIn(8 * DAY, false, 'x'), checkIn(DAY, true)], 2 * DAY);
		expect(m.status).toBe('mastered');
		const unordered = unitMastery(unit, [], [checkIn(9 * DAY, true), checkIn(8 * DAY, false)], 9 * DAY + 1);
		expect(unordered.status).toBe('mastered');
	});
});

describe('continueTarget', () => {
	const units = [
		{ id: 'a', lessons: [{ id: 'a1' }] },
		{ id: 'b', lessons: [{ id: 'b1' }, { id: 'b2' }] }
	];
	const m = (status: string, checkInReady = false) => ({ status, checkInReady, checkInAt: null }) as ReturnType<typeof unitMastery>;
	it('prefers a ready Check-in', () => {
		expect(continueTarget(units, { a: m('in-progress'), b: m('mastered', true) }, [])).toEqual({ kind: 'check-in', unitId: 'b' });
	});
	it('otherwise picks the next unfinished Lesson in path order', () => {
		const completions = [
			{ unitId: 'a', lessonId: 'a1' },
			{ unitId: 'b', lessonId: 'b1' }
		];
		expect(continueTarget(units, { a: m('completed'), b: m('in-progress') }, completions)).toEqual({
			kind: 'lesson',
			unitId: 'b',
			lessonId: 'b2'
		});
	});
	it('skips Units that are Mastered without Lessons', () => {
		expect(continueTarget(units, { a: m('mastered'), b: m('not-started') }, [])).toEqual({
			kind: 'lesson',
			unitId: 'b',
			lessonId: 'b1'
		});
	});
	it('prefers a Lesson with a fresh Bookmark over the path order', () => {
		const bookmarked = [{ unitId: 'b', lessonId: 'b2' }];
		expect(continueTarget(units, { a: m('not-started'), b: m('in-progress') }, [], bookmarked)).toEqual({
			kind: 'lesson',
			unitId: 'b',
			lessonId: 'b2'
		});
	});
	it('prefers a Check-in over a Bookmark', () => {
		const bookmarked = [{ unitId: 'b', lessonId: 'b2' }];
		expect(continueTarget(units, { a: m('completed', true), b: m('in-progress') }, [], bookmarked)).toEqual({ kind: 'check-in', unitId: 'a' });
	});
	it('continues a Unit in progress before starting a new one earlier in the tree', () => {
		const completions = [{ unitId: 'b', lessonId: 'b1' }];
		expect(continueTarget(units, { a: m('not-started'), b: m('in-progress') }, completions)).toEqual({
			kind: 'lesson',
			unitId: 'b',
			lessonId: 'b2'
		});
	});
	it('skips Units whose Lessons are not playable, but keeps a ready Check-in first', () => {
		const playable = (id: string) => id !== 'b';
		const completions = [{ unitId: 'a', lessonId: 'a1' }];
		const bookmarked = [{ unitId: 'b', lessonId: 'b2' }];
		expect(continueTarget(units, { a: m('completed'), b: m('in-progress') }, completions, bookmarked, playable)).toBeNull();
		expect(continueTarget(units, { a: m('completed', true), b: m('not-started') }, completions, [], playable)).toEqual({
			kind: 'check-in',
			unitId: 'a'
		});
	});
	it('is null when nothing is left', () => {
		expect(continueTarget(units, { a: m('mastered'), b: m('needs-review') }, [])).toBeNull();
	});
});

describe('Pass mark', () => {
	it('accepts 50–100% only', () => {
		expect(isValidPassMark(0.5)).toBe(true);
		expect(isValidPassMark(1)).toBe(true);
		expect(isValidPassMark(DEFAULT_PASS_MARK)).toBe(true);
		for (const v of [0.49, 1.01, NaN, '0.8', undefined]) expect(isValidPassMark(v)).toBe(false);
	});
	it('clamps stored values and defaults missing ones', () => {
		expect(passMarkOf(0.2)).toBe(0.5);
		expect(passMarkOf(3)).toBe(1);
		expect(passMarkOf(0.9)).toBe(0.9);
		expect(passMarkOf(undefined)).toBe(DEFAULT_PASS_MARK);
		expect(passMarkOf(NaN)).toBe(DEFAULT_PASS_MARK);
	});
});
