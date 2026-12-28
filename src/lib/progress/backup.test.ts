import { describe, expect, it } from 'vitest';
import { BACKUP_VERSION, parseBackup, toBackup, type ProgressData } from './backup';

const data: ProgressData = {
	learners: [{ id: 'a', name: 'Lucía', avatar: '🦊', createdAt: 1, passMark: 0.8 }],
	attempts: [
		{ learnerId: 'a', unitId: 's6', lessonId: 'l1', step: 3, answer: 25, correct: true, mistake: null, at: 2 }
	],
	completions: [{ learnerId: 'a', unitId: 's6', lessonId: 'l1', at: 3 }],
	bookmarks: [{ learnerId: 'a', unitId: 's6', lessonId: 'l1', step: 2, seed: 7, savedAt: 4 }],
	checkIns: [{ learnerId: 'a', unitId: 's6', at: 5, correct: 7, total: 8, passed: true }]
};

describe('backup', () => {
	it('round-trips through JSON text', () => {
		const text = toBackup(data, 100);
		expect(parseBackup(text)).toEqual({ ok: true, data });
	});
	it('stamps app name, version and export time', () => {
		expect(JSON.parse(toBackup(data, 100))).toMatchObject({ app: 'matika', version: 2, exportedAt: 100 });
		expect(BACKUP_VERSION).toBe(2);
	});
	it('rejects text that is not JSON', () => {
		expect(parseBackup('nope')).toEqual({ ok: false, error: 'not-json' });
	});
	it('rejects files from other apps', () => {
		expect(parseBackup('{"app":"other","version":1}')).toEqual({ ok: false, error: 'not-matika' });
	});
	it('rejects newer versions', () => {
		expect(parseBackup('{"app":"matika","version":3}')).toEqual({ ok: false, error: 'unsupported-version' });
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
	it('migrates a version 1 copy: default Pass mark and no Check-ins', () => {
		const v1 = JSON.parse(toBackup(data, 1));
		v1.version = 1;
		delete v1.checkIns;
		delete v1.learners[0].passMark;
		const result = parseBackup(JSON.stringify(v1));
		expect(result).toEqual({ ok: true, data: { ...data, checkIns: [] } });
	});
	it('rejects records pointing at unknown Learners', () => {
		const bad = JSON.parse(toBackup(data, 1));
		bad.completions[0].learnerId = 'ghost';
		expect(parseBackup(JSON.stringify(bad))).toEqual({ ok: false, error: 'invalid' });
	});
});
