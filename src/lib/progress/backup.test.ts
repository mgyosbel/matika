import { describe, expect, it } from 'vitest';
import { BACKUP_VERSION, parseBackup, toBackup, type ProgressData } from './backup';

const data: ProgressData = {
	learners: [{ id: 'a', name: 'Lucía', avatar: '🦊', createdAt: 1, passMark: 0.8, narration: true, sounds: false, unlocked: ['s7a'] }],
	attempts: [
		{ learnerId: 'a', unitId: 's6', lessonId: 'l1', step: 3, answer: 25, correct: true, mistake: null, at: 2 },
		{ learnerId: 'a', unitId: 's6', lessonId: 'l1', step: 4, answer: { hour: 75, minute: 180 }, correct: true, mistake: null, at: 3 },
		{ learnerId: 'a', unitId: 's6', lessonId: 'l1', step: 5, answer: ['las', 3, true, null], correct: true, mistake: null, at: 4 }
	],
	completions: [{ learnerId: 'a', unitId: 's6', lessonId: 'l1', at: 3 }],
	bookmarks: [{ learnerId: 'a', unitId: 's6', lessonId: 'l1', step: 2, seed: 7, savedAt: 4 }],
	checkIns: [{ learnerId: 'a', unitId: 's6', at: 5, correct: 7, total: 8, passed: true }],
	stickers: [{ learnerId: 'a', unitId: 's6', at: 5 }]
};

describe('backup', () => {
	it('round-trips through JSON text', () => {
		const text = toBackup(data, 100);
		expect(parseBackup(text)).toEqual({ ok: true, data });
	});
	it('stamps app name, version and export time', () => {
		expect(JSON.parse(toBackup(data, 100))).toMatchObject({ app: 'matika', version: 5, exportedAt: 100 });
		expect(BACKUP_VERSION).toBe(5);
	});
	it('rejects text that is not JSON', () => {
		expect(parseBackup('nope')).toEqual({ ok: false, error: 'not-json' });
	});
	it('rejects files from other apps', () => {
		expect(parseBackup('{"app":"other","version":1}')).toEqual({ ok: false, error: 'not-matika' });
	});
	it('rejects newer versions', () => {
		expect(parseBackup('{"app":"matika","version":6}')).toEqual({ ok: false, error: 'unsupported-version' });
	});
	it('rejects malformed records', () => {
		const bad = JSON.parse(toBackup(data, 1));
		bad.attempts[0].correct = 'yes';
		expect(parseBackup(JSON.stringify(bad))).toEqual({ ok: false, error: 'invalid' });
	});
	it('rejects unknown Diagnosed mistakes', () => {
		const bad = JSON.parse(toBackup(data, 1));
		bad.attempts[0].mistake = 'made-up';
		expect(parseBackup(JSON.stringify(bad))).toEqual({ ok: false, error: 'invalid' });
	});
	it('accepts every Diagnosed mistake an Activity can report', () => {
		const ok = JSON.parse(toBackup(data, 1));
		ok.attempts[0] = { ...ok.attempts[0], correct: false, mistake: 'wrong-column' };
		expect(parseBackup(JSON.stringify(ok))).toMatchObject({ ok: true });
	});
	it('migrates a version 1 copy: default Pass mark and no Check-ins', () => {
		const v1 = JSON.parse(toBackup(data, 1));
		v1.version = 1;
		delete v1.checkIns;
		delete v1.learners[0].passMark;
		for (const k of ['narration', 'sounds', 'unlocked']) delete v1.learners[0][k];
		const result = parseBackup(JSON.stringify(v1));
		expect(result).toEqual({ ok: true, data: { ...data, learners: [{ ...data.learners[0], sounds: true, unlocked: [] }], checkIns: [], stickers: [] } });
	});
	it("migrates a version 2 copy: each Unit's first pass earns its Sticker", () => {
		const v2 = JSON.parse(toBackup(data, 1));
		v2.version = 2;
		delete v2.stickers;
		v2.learners = [{ ...data.learners[0], sounds: true, unlocked: [] }];
		v2.checkIns = [
			{ learnerId: 'a', unitId: 's6', at: 9, correct: 8, total: 8, passed: true },
			{ learnerId: 'a', unitId: 's6', at: 4, correct: 2, total: 8, passed: false },
			...data.checkIns
		];
		const result = parseBackup(JSON.stringify(v2));
		expect(result).toEqual({ ok: true, data: { ...data, learners: v2.learners, checkIns: v2.checkIns } });
	});
	it('rejects a version 2 copy with malformed Check-ins', () => {
		expect(parseBackup(JSON.stringify({ app: 'matika', version: 2, learners: [], attempts: [], completions: [], bookmarks: [], checkIns: [null] }))).toEqual({
			ok: false,
			error: 'invalid'
		});
	});
	it('rejects Pass marks outside 50–100%', () => {
		for (const passMark of [0.3, 1.5]) {
			const bad = JSON.parse(toBackup(data, 1));
			bad.learners[0].passMark = passMark;
			expect(parseBackup(JSON.stringify(bad))).toEqual({ ok: false, error: 'invalid' });
		}
	});
	it('migrates a version 3 copy: narration and sounds on, nothing unlocked by hand', () => {
		const v3 = JSON.parse(toBackup(data, 1));
		v3.version = 3;
		for (const k of ['narration', 'sounds', 'unlocked']) delete v3.learners[0][k];
		expect(parseBackup(JSON.stringify(v3))).toEqual({ ok: true, data: { ...data, learners: [{ ...data.learners[0], sounds: true, unlocked: [] }] } });
	});
	it('migrates a version 4 copy: its whole-number answers stay valid', () => {
		const v4 = JSON.parse(toBackup({ ...data, attempts: data.attempts.slice(0, 1) }, 1));
		v4.version = 4;
		expect(parseBackup(JSON.stringify(v4))).toEqual({ ok: true, data: { ...data, attempts: data.attempts.slice(0, 1) } });
	});
	it('rejects answers that are not plain JSON values', () => {
		for (const answer of [undefined, '__missing__']) {
			const bad = JSON.parse(toBackup(data, 1));
			if (answer === undefined) delete bad.attempts[0].answer;
			else bad.attempts[0].answer = { deep: [{ x: undefined }], n: Infinity };
			const text = JSON.stringify(bad).replace('"n":null', '"n":1e999');
			expect(parseBackup(text)).toEqual({ ok: false, error: 'invalid' });
		}
	});
	it('rejects manual unlocks that are not a list of Unit ids', () => {
		const bad = JSON.parse(toBackup(data, 1));
		bad.learners[0].unlocked = ['s7a', 3];
		expect(parseBackup(JSON.stringify(bad))).toEqual({ ok: false, error: 'invalid' });
	});
	it('rejects duplicate Stickers for one Unit', () => {
		const bad = JSON.parse(toBackup(data, 1));
		bad.stickers.push({ ...bad.stickers[0], at: 7 });
		expect(parseBackup(JSON.stringify(bad))).toEqual({ ok: false, error: 'invalid' });
	});
	it('rejects records pointing at unknown Learners', () => {
		const bad = JSON.parse(toBackup(data, 1));
		bad.completions[0].learnerId = 'ghost';
		expect(parseBackup(JSON.stringify(bad))).toEqual({ ok: false, error: 'invalid' });
	});
});
