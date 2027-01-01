import { describe, expect, it } from 'vitest';
import {
	answerOfMass,
	DIALS,
	diagnoseMass,
	dialMarks,
	generateConvert,
	generateHeavier,
	generateJug,
	generateScale,
	generateBucket,
	g,
	generateUnitChoice,
	heavierIndex,
	isCorrectMass,
	kilos,
	litros,
	MASS_MISTAKES,
	MASS_THINGS,
	needleAngle,
	readNeedle,
	type MassProblem
} from './mass';

describe('the kitchen scale', () => {
	for (const dial of ['g', 'kg'] as const)
		it(`reads every mark of the ${dial} dial back from the needle's angle`, () => {
			const marks = dialMarks(dial);
			expect(marks[0].value).toBe(0);
			expect(marks.at(-1)!.value).toBe(DIALS[dial].max);
			for (const m of marks) {
				expect(m.angle).toBe(needleAngle(dial, m.value));
				expect(readNeedle(dial, m.angle)).toBe(m.value);
				// A needle a little off a mark still reads that mark.
				expect(readNeedle(dial, m.angle + 2)).toBe(m.value);
			}
			for (let i = 1; i < marks.length; i++) expect(marks[i].angle).toBeGreaterThan(marks[i - 1].angle);
		});

	it('has marks every 100 g, labelled every 500 g, and every half kilo, labelled every kilo', () => {
		expect(dialMarks('g').map((m) => m.value)).toEqual([0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]);
		expect(
			dialMarks('g')
				.filter((m) => m.major)
				.map((m) => m.value)
		).toEqual([0, 500, 1000]);
		expect(dialMarks('kg').map((m) => m.value)).toEqual([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]);
		expect(
			dialMarks('kg')
				.filter((m) => m.major)
				.map((m) => m.value)
		).toEqual([0, 1, 2, 3, 4, 5]);
	});

	it('puts the needle of a generated problem on the mark of its answer', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const dial of ['g', 'kg'] as const) {
				const p = generateScale(seed, dial);
				expect(readNeedle(dial, needleAngle(dial, p.value))).toBe(answerOfMass(p));
			}
	});
});

describe('heavier and lighter', () => {
	it('depends only on the weights, never on how big the things look', () => {
		for (let seed = 0; seed < 100; seed++) {
			const p = generateHeavier(seed, seed % 2 ? 'heavy' : 'light', seed % 3 === 0);
			const [a, b] = p.things.map((t) => MASS_THINGS[t].grams);
			expect(a).not.toBe(b);
			const heavy = a > b ? 0 : 1;
			expect(heavierIndex(p.things)).toBe(heavy);
			expect(answerOfMass(p)).toBe(p.ask === 'heavy' ? heavy : 1 - heavy);
		}
	});

	it('sets the trap of a big light thing against a small heavy one', () => {
		for (let seed = 0; seed < 50; seed++) {
			const p = generateHeavier(seed, 'heavy', true);
			const [a, b] = p.things.map((t) => MASS_THINGS[t]);
			const heavy = a.grams > b.grams ? a : b;
			const light = heavy === a ? b : a;
			expect(heavy.look).toBeLessThan(light.look);
		}
	});

	it('calls picking the big light thing «bigger is heavier», and the other way round «swapped»', () => {
		const trap: MassProblem = { type: 'heavier', things: ['globo', 'piedra'], ask: 'heavy' };
		expect(diagnoseMass(trap, 0)).toBe('mass:bigger-heavier');
		const trapLight: MassProblem = { type: 'heavier', things: ['globo', 'piedra'], ask: 'light' };
		expect(diagnoseMass(trapLight, 1)).toBe('mass:bigger-heavier');
		const plain: MassProblem = { type: 'heavier', things: ['lapiz', 'mochila'], ask: 'heavy' };
		expect(diagnoseMass(plain, 0)).toBe('mass:heavy-light-swapped');
	});
});

describe('diagnosis', () => {
	it('reads a neighbouring mark as the wrong mark, and counted marks as counted', () => {
		const g: MassProblem = { type: 'scale', dial: 'g', thing: 'manzana', value: 300 };
		expect(diagnoseMass(g, 200)).toBe('mass:wrong-mark');
		expect(diagnoseMass(g, 400)).toBe('mass:wrong-mark');
		expect(diagnoseMass(g, 3)).toBe('mass:counted-marks');
		const kg: MassProblem = { type: 'scale', dial: 'kg', thing: 'mochila', value: 3 };
		expect(diagnoseMass(kg, 2)).toBe('mass:wrong-mark');
		expect(diagnoseMass(kg, 6)).toBe('mass:counted-marks');
	});

	it('prefers «counted marks» over «wrong mark» when both fit (1 kg read as 2)', () => {
		const kg: MassProblem = { type: 'scale', dial: 'kg', thing: 'libro', value: 1 };
		expect(diagnoseMass(kg, 2)).toBe('mass:counted-marks');
		expect(diagnoseMass(kg, 0)).toBe('mass:wrong-mark');
	});

	it('spots kg/g confusion and half for quarter', () => {
		expect(diagnoseMass({ type: 'convert', what: 'kg-g', n: 3 }, 3)).toBe('mass:kg-g');
		expect(diagnoseMass({ type: 'convert', what: 'kg-g', n: 3 }, 300)).toBe('mass:kg-g');
		expect(diagnoseMass({ type: 'convert', what: 'half-kg', n: 1 }, 250)).toBe('mass:half-quarter');
		expect(diagnoseMass({ type: 'convert', what: 'quarter-kg', n: 1 }, 500)).toBe('mass:half-quarter');
		expect(diagnoseMass({ type: 'convert', what: 'half-l', n: 1 }, 4)).toBe('mass:half-quarter');
		expect(diagnoseMass({ type: 'convert', what: 'quarter-l', n: 1 }, 2)).toBe('mass:half-quarter');
		expect(diagnoseMass({ type: 'unit', thing: 'manzana', units: ['g', 'kg'] }, 1)).toBe('mass:kg-g');
	});

	it('prefers «half for quarter» over «wrong mark» on the jug', () => {
		expect(diagnoseMass({ type: 'jug', quarters: 2 }, 0)).toBe('mass:half-quarter');
		expect(diagnoseMass({ type: 'jug', quarters: 1 }, 1)).toBe('mass:half-quarter');
		expect(diagnoseMass({ type: 'jug', quarters: 4 }, 1)).toBe('mass:wrong-mark');
		expect(diagnoseMass({ type: 'bucket', litres: 5 }, 6)).toBe('mass:wrong-mark');
	});

	it('only reports known mistakes, and never for a right answer', () => {
		const ps: MassProblem[] = [];
		for (let s = 0; s < 40; s++)
			ps.push(
				generateHeavier(s, 'heavy', true),
				generateScale(s, 'g'),
				generateScale(s, 'kg'),
				generateConvert(s, 'kg-g'),
				generateUnitChoice(s),
				generateJug(s),
				generateBucket(s)
			);
		for (const p of ps) {
			const c = answerOfMass(p);
			expect(isCorrectMass(p, c)).toBe(true);
			for (const w of [c - 1, c + 1, 0, 1, 2, 3, 250, 500, 1000]) if (w !== c && w >= 0) expect(MASS_MISTAKES).toContain(diagnoseMass(p, w));
		}
	});
});

describe('words and symbols', () => {
	it('writes amounts the Spain way, with singular and plural', () => {
		expect(g(250)).toBe('250\u00a0g');
		expect(kilos(1)).toBe('1 kilo');
		expect(kilos(2)).toBe('2 kilos');
		expect(litros(1)).toBe('1 litro');
		expect(litros(3)).toBe('3 litros');
	});

	it('keeps conversions within N5 range', () => {
		for (let s = 0; s < 50; s++) expect(answerOfMass(generateConvert(s, 'kg-g'))).toBeLessThanOrEqual(5000);
	});
});
