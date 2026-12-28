import { describe, expect, it } from 'vitest';
import {
	answerOfLength,
	cm,
	diagnoseLength,
	generateCombine,
	generateDraw,
	generateEstimate,
	isCorrectLength,
	generateMetre,
	generatePalmos,
	generateRead,
	generateUnitChoice,
	LENGTH_MISTAKES,
	RULER_CM,
	UNIT_THINGS,
	type LengthProblem
} from './length';

const seeds = Array.from({ length: 200 }, (_, i) => i);

describe('cm', () => {
	it('writes the symbol after a no-break space, Spain notation', () => {
		expect(cm(15)).toBe('15\u00a0cm');
	});
});

describe('generateRead', () => {
	it('puts the thing at 0 unless asked for a harder, shifted Step', () => {
		for (const s of seeds) {
			const p = generateRead(s);
			expect(p.start).toBe(0);
			expect(p.length).toBeGreaterThanOrEqual(2);
			expect(p.length).toBeLessThanOrEqual(RULER_CM);
		}
	});

	it('keeps within max', () => {
		for (const s of seeds) expect(generateRead(s, false, 8).length).toBeLessThanOrEqual(8);
	});

	it('shifted things start after 0 and end on the ruler', () => {
		for (const s of seeds) {
			const p = generateRead(s, true);
			expect(p.start).toBeGreaterThanOrEqual(1);
			expect(p.start + p.length).toBeLessThanOrEqual(RULER_CM);
			expect(p.length).toBeGreaterThanOrEqual(2);
		}
		expect(new Set(seeds.map((s) => generateRead(s, true).start)).has(1)).toBe(true);
	});

	it('answers with the length, read where the thing ends', () => {
		const p = generateRead(3, true);
		expect(answerOfLength(p)).toBe(p.length);
	});
});

describe('diagnoseLength on a ruler', () => {
	const at0: LengthProblem = { type: 'read', thing: 'lapiz', start: 0, length: 7 };
	const at1: LengthProblem = { type: 'read', thing: 'lapiz', start: 1, length: 7 };
	const at3: LengthProblem = { type: 'read', thing: 'cinta', start: 3, length: 6 };

	it('counting ticks instead of spaces gives one too many', () => {
		expect(diagnoseLength(at0, 8)).toBe('ruler:counted-ticks');
		expect(diagnoseLength(at3, 7)).toBe('ruler:counted-ticks');
	});

	it('thinking the ruler starts at 1 gives one too few at 0, and reads the end at 1', () => {
		expect(diagnoseLength(at0, 6)).toBe('ruler:from-one');
		expect(diagnoseLength(at1, 8)).toBe('ruler:from-one');
	});

	it('reading only the end of a shifted thing forgets its start', () => {
		expect(diagnoseLength(at3, 9)).toBe('ruler:forgot-start');
	});

	it('reading the start instead of the end', () => {
		expect(diagnoseLength(at3, 3)).toBe('ruler:read-start');
	});

	it('else unknown', () => {
		expect(diagnoseLength(at0, 12)).toBe('ruler:unknown');
	});
});

describe('estimate', () => {
	it('is the same thing and length as the read Step that follows it, from 0', () => {
		for (const s of seeds) {
			const e = generateEstimate(s);
			expect(e.type).toBe('estimate');
			const r = generateRead(s);
			expect([e.thing, e.length]).toEqual([r.thing, r.length]);
		}
	});

	it('accepts any reasonable estimate, and diagnoses far ones', () => {
		const p = { type: 'estimate', thing: 'lapiz', length: 10 } as const;
		for (const a of [7, 8, 10, 12, 13]) expect(isCorrectLength(p, a)).toBe(true);
		for (const a of [6, 14, 1, 30]) expect(isCorrectLength(p, a)).toBe(false);
		expect(diagnoseLength(p, 30)).toBe('ruler:estimate-far');
		const small = { type: 'estimate', thing: 'lapiz', length: 4 } as const;
		for (const a of [2, 3, 4, 5, 6]) expect(isCorrectLength(small, a)).toBe(true);
		expect(isCorrectLength(small, 7)).toBe(false);
	});
});

describe('generateDraw', () => {
	it('asks for a line of 3 to 12 cm; starting at 1 ends one further', () => {
		for (const s of seeds) {
			const p = generateDraw(s);
			expect(p.cm).toBeGreaterThanOrEqual(3);
			expect(p.cm).toBeLessThanOrEqual(12);
			expect(answerOfLength(p)).toBe(p.cm);
			expect(diagnoseLength(p, p.cm + 1)).toBe('ruler:from-one');
			// Counting ticks from the 0 tick as 1 ends the line one cm short.
			expect(diagnoseLength(p, p.cm - 1)).toBe('ruler:counted-ticks');
		}
	});
});

describe('generatePalmos', () => {
	it('two children measure the same thing; the bigger palmo needs fewer', () => {
		for (const s of seeds) {
			const p = generatePalmos(s, s % 2 ? 'more' : 'less');
			expect(p.widths[0]).not.toBe(p.widths[1]);
			expect(p.size % p.widths[0]).toBe(0);
			expect(p.size % p.widths[1]).toBe(0);
			const counts = p.widths.map((w) => p.size / w);
			const c = answerOfLength(p);
			if (p.ask === 'more') expect(counts[c]).toBeLessThan(counts[1 - c]);
			else expect(counts[c]).toBeGreaterThan(counts[1 - c]);
			expect(diagnoseLength(p, 1 - c)).toBe('ruler:more-units-bigger');
		}
	});
});

describe('generateMetre', () => {
	it('asks how many cm make 1 m, or how many are missing, in tens', () => {
		expect(answerOfLength(generateMetre(1, false))).toBe(100);
		for (const s of seeds) {
			const p = generateMetre(s, true);
			expect(p.have % 10).toBe(0);
			expect(p.have).toBeGreaterThanOrEqual(10);
			expect(p.have).toBeLessThanOrEqual(90);
			expect(answerOfLength(p)).toBe(100 - p.have);
			expect(diagnoseLength(p, (100 - p.have) / 10)).toBe('ruler:strips-not-cm');
		}
	});

	it('1 m is not 1 or 10 cm', () => {
		const p = generateMetre(1, false);
		expect(diagnoseLength(p, 1)).toBe('ruler:cm-m-swapped');
		expect(diagnoseLength(p, 10)).toBe('ruler:strips-not-cm');
	});
});

describe('generateUnitChoice', () => {
	it('offers the same number in cm and in m; the realistic one is right', () => {
		for (const s of seeds) {
			const p = generateUnitChoice(s);
			const c = answerOfLength(p);
			expect(p.units[c]).toBe(UNIT_THINGS[p.thing].unit);
			expect(new Set(p.units)).toEqual(new Set(['cm', 'm']));
			expect(diagnoseLength(p, 1 - c)).toBe('ruler:cm-m-swapped');
		}
		expect(new Set(seeds.map((s) => UNIT_THINGS[generateUnitChoice(s).thing].unit))).toEqual(new Set(['cm', 'm']));
	});
});

describe('generateCombine', () => {
	it('two things from 0, different lengths; sums within the ruler', () => {
		for (const s of seeds)
			for (const ask of ['sum', 'diff'] as const) {
				const p = generateCombine(s, ask);
				expect(p.things[0]).not.toBe(p.things[1]);
				expect(Math.abs(p.lengths[0] - p.lengths[1])).toBeGreaterThanOrEqual(2);
				expect(Math.max(...p.lengths)).toBeLessThanOrEqual(RULER_CM);
				expect(p.lengths[0] + p.lengths[1]).toBeLessThanOrEqual(20);
				const [a, b] = p.lengths;
				expect(answerOfLength(p)).toBe(ask === 'sum' ? a + b : Math.abs(a - b));
			}
	});

	it('adding when asked for the difference', () => {
		const p: LengthProblem = { type: 'combine', things: ['lapiz', 'cinta'], lengths: [9, 4], ask: 'diff' };
		expect(diagnoseLength(p, 13)).toBe('ruler:sum-for-diff');
		expect(diagnoseLength(p, 6)).toBe('ruler:unknown');
	});
});

describe('LENGTH_MISTAKES', () => {
	it('are prefixed with the Activity', () => {
		for (const m of LENGTH_MISTAKES) expect(m).toMatch(/^ruler:/);
	});
});
