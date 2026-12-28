import { describe, expect, it } from 'vitest';
import type { UnitMastery } from '$lib/progress/mastery';
import { lessonsPlayable, startedMastery, topicSummary, unitStatuses } from './status';

const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });

describe('startedMastery', () => {
	it('shows a not-started Unit as in progress when it has a resumable Bookmark', () => {
		expect(startedMastery(m('not-started'), true).status).toBe('in-progress');
		expect(startedMastery(m('not-started'), false).status).toBe('not-started');
		expect(startedMastery(m('completed'), true).status).toBe('completed');
	});
});

describe('unitStatuses', () => {
	const built = new Set(['s6', 's7a']);

	it('shows Units without content as coming soon', () => {
		expect(unitStatuses(built, {}).s7b).toBe('coming-soon');
	});

	it('treats unbuilt Prerequisites as met, so a built Unit is available', () => {
		expect(unitStatuses(built, {}).s6).toBe('available');
	});

	it('locks a Unit until its ★ Prerequisite is Mastered', () => {
		expect(unitStatuses(built, { s6: m('completed') }).s7a).toBe('locked');
		expect(unitStatuses(built, { s6: m('mastered') }).s7a).toBe('available');
		// Needs review never re-locks what was already unlocked.
		expect(unitStatuses(built, { s6: m('needs-review') }).s7a).toBe('available');
	});

	it('keeps a Unit open once started or tested out, even when its Prerequisites are not met', () => {
		expect(unitStatuses(built, { s7a: m('mastered') }).s7a).toBe('mastered');
		expect(unitStatuses(built, { s7a: m('needs-review') }).s7a).toBe('needs-review');
		expect(unitStatuses(built, { s7a: m('completed') }).s7a).toBe('completed');
		expect(unitStatuses(built, { s7a: m('in-progress') }).s7a).toBe('in-progress');
		expect(unitStatuses(built, {}).s7a).toBe('locked');
	});

	it('accepts Completed for a plain Prerequisite', () => {
		const b = new Set(['s5', 's6']);
		expect(unitStatuses(b, { s5: m('in-progress') }).s6).toBe('locked');
		expect(unitStatuses(b, { s5: m('completed') }).s6).toBe('available');
	});

	it('locks a Unit with several Prerequisites until all of them are met', () => {
		const b = new Set(['n3', 'n4', 'n6']);
		expect(unitStatuses(b, { n3: m('completed') }).n6).toBe('locked');
		expect(unitStatuses(b, { n4: m('completed') }).n6).toBe('locked');
		expect(unitStatuses(b, { n3: m('completed'), n4: m('completed') }).n6).toBe('available');
	});

	it('a manual unlock by the Parent opens a locked Unit', () => {
		expect(unitStatuses(built, { s6: m('completed') }, new Set(['s7a'])).s7a).toBe('available');
		expect(unitStatuses(built, { s6: m('completed'), s7a: m('in-progress') }, new Set(['s7a'])).s7a).toBe('in-progress');
		// Unbuilt Units stay coming soon.
		expect(unitStatuses(built, {}, new Set(['s7b'])).s7b).toBe('coming-soon');
	});

	it('reports progress statuses of unlocked Units', () => {
		const s = unitStatuses(built, { s6: m('mastered'), s7a: m('in-progress') });
		expect(s.s6).toBe('mastered');
		expect(s.s7a).toBe('in-progress');
	});
});

describe('lessonsPlayable', () => {
	const built = new Set(['s6', 's7a']);

	it('blocks the Lessons of a locked Unit', () => {
		expect(lessonsPlayable(unitStatuses(built, {}).s7a)).toBe(false);
		expect(lessonsPlayable('coming-soon')).toBe(false);
	});

	it('opens them by Prerequisites, manual unlock or test-out', () => {
		expect(lessonsPlayable(unitStatuses(built, { s6: m('mastered') }).s7a)).toBe(true);
		expect(lessonsPlayable(unitStatuses(built, {}, new Set(['s7a'])).s7a)).toBe(true);
		expect(lessonsPlayable(unitStatuses(built, { s7a: m('mastered') }).s7a)).toBe(true);
	});
});

describe('topicSummary', () => {
	it('counts built, Completed and Mastered Units in a Topic', () => {
		const s = unitStatuses(new Set(['s6', 's7a']), { s6: m('mastered') });
		expect(topicSummary('suma-y-resta', s)).toEqual({ total: 11, built: 2, completed: 1, mastered: 1 });
		expect(topicSummary('numeros', s)).toEqual({ total: 9, built: 0, completed: 0, mastered: 0 });
	});

	it('counts Needs review as Completed but not Mastered', () => {
		const s = unitStatuses(new Set(['s6']), { s6: m('needs-review') });
		expect(topicSummary('suma-y-resta', s)).toMatchObject({ completed: 1, mastered: 0 });
	});
});
