import { describe, expect, it } from 'vitest';
import { equation, equationSpoken, options, question, unitConvert } from '$lib/activities/unit-convert/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { answerOfConvert, directionOf, factorBetween, UNIT_CONVERT_MISTAKES, type UnitConvertProblem } from '$lib/math/unit-convert';
import { expectNoMatch } from '$lib/testing/texts';
import { BUILT } from './built';
import { checkInM9, CHECK_IN_SIZE, unitM9 } from './m9';

const practiceOf = (seed: number) => unitM9(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const SUPPORTS = ['guided', 'independent', 'paper'] as const;

const wrongs = (p: UnitConvertProblem): number[] => {
	const c = answerOfConvert(p);
	if (p.type === 'factor') return p.options.map((_, i) => i).filter((v) => v !== c);
	const f = factorBetween(p.from, p.to);
	const cand =
		p.type === 'mixed'
			? [
					p.major * f,
					p.major * 10 + p.remainder,
					p.major * 100 + p.remainder,
					p.major * 1000 + p.remainder,
					Number(`${p.major}${p.remainder}`),
					Math.floor(c / 10),
					c + 1
				]
			: [c * 10, Math.floor(c / 10), p.value * 10, p.value * 100, p.value * 1000, Math.floor(p.value / 10), Math.floor(p.value / 100), c + 1];
	return [...new Set(cand)].filter((n) => n > 0 && n !== c);
};

const allProblems = () => {
	const ps: UnitConvertProblem[] = [];
	for (let seed = 0; seed < 30; seed++) ps.push(...practiceOf(seed).map((s) => s.problem), ...checkInM9(seed));
	return ps;
};

describe('unitM9', () => {
	const unit = unitM9(42);

	it('is built on its own unit-convert Activity, tracked with a Reto', () => {
		expect(BUILT.m9.activity).toBe(unitConvert);
		expect(BUILT.m9.unit(1).id).toBe('m9');
		expect(BUILT.m9.checkIn).toBeTypeOf('function');
	});

	it('prefixes every mistake id with unit-convert:', () => {
		for (const m of UNIT_CONVERT_MISTAKES) expect(m).toMatch(/^unit-convert:/);
	});

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.lessons).toHaveLength(4);
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			expect(new Set(ranks)).toEqual(new Set([0, 1, 2, 3]));
		}
	});

	it('covers length (km, m, cm, mm), mass (kg, g), capacity (l, ml), mixed and factor problems', () => {
		const steps = practiceOf(42);
		expect(new Set(steps.map((s) => s.problem.type))).toEqual(new Set(['convert', 'mixed', 'factor']));
		const units = new Set<string>();
		for (const s of steps) {
			units.add(s.problem.from);
			units.add(s.problem.to);
		}
		expect(units).toEqual(new Set(['km', 'm', 'cm', 'mm', 'kg', 'g', 'l', 'ml']));
	});

	it('shows no emoji, no misconception wording, and no broken strings anywhere', () => {
		const emoji = /\p{Extended_Pictographic}/u;
		const texts: string[] = [unitConvert.checkInText];
		for (let seed = 0; seed < 20; seed++) {
			for (const l of unitM9(seed).lessons) {
				texts.push(l.title);
				for (const s of l.steps) texts.push(s.text);
			}
		}
		for (const p of allProblems()) {
			texts.push(question(p), unitConvert.worked(p));
			if (p.type !== 'factor') texts.push(equation(p, false), equation(p, true), equationSpoken(p, false), equationSpoken(p, true));
			for (const o of options(p) ?? []) texts.push(o.label, o.spoken);
			for (const m of UNIT_CONVERT_MISTAKES) for (const sup of SUPPORTS) texts.push(unitConvert.hint(p, m, sup));
			const r = unitConvert.refuerzo!(p);
			if (r) texts.push(r.text);
		}
		expectNoMatch(texts, emoji, /undefined|NaN/, /añade (un |dos |tres )?cero|añadir ceros|pon un cero/i, /mira la escalera/i, /dividimos por/i);
	});

	it('never leaks the numeric answer in equationSpoken before reveal', () => {
		for (const p of allProblems()) {
			if (p.type === 'factor') continue;
			const spoken = equationSpoken(p, false);
			expect(spoken).not.toMatch(/\b(km|cm|mm|kg|ml)\b/);
			expect(spoken).toContain('cuántos');
		}
	});

	it('never gives the right answer as a wrong option', () => {
		for (const p of allProblems()) {
			const o = options(p);
			if (!o) continue;
			expect(new Set(o.map((x) => x.label)).size).toBe(o.length);
			expect(o.filter((x) => unitConvert.isCorrect(p, x.value))).toHaveLength(1);
		}
	});

	it('gives truthful hints at every support level and direction, reaching every mistake id', () => {
		const seen = new Set<string>();
		for (let seed = 0; seed < 25; seed++) {
			for (const s of practiceOf(seed)) {
				const p = s.problem;
				const c = answerOfConvert(p);
				expect(unitConvert.isCorrect(p, c)).toBe(true);
				expect(question(p)).toMatch(/\?$/);
				for (const w of wrongs(p)) {
					const m = unitConvert.diagnose(p, { support: s.support, work: null, answer: w });
					seen.add(m);
					expect(UNIT_CONVERT_MISTAKES).toContain(m);
					const each = SUPPORTS.map((sup) => unitConvert.hint(p, m, sup));
					expect(new Set(each).size).toBe(1);
					if (p.type === 'convert' && m === 'unit-convert:wrong-direction') {
						if (directionOf(p.from, p.to) === 'mul') expect(each[0]).toMatch(/multiplicar/);
						else expect(each[0]).toMatch(/dividir/);
					}
					if (p.type === 'factor' && m === 'unit-convert:wrong-factor') {
						expect(each[0]).not.toMatch(/×|:|1000|100|10/);
					}
				}
				const r = unitConvert.refuerzo!(p);
				expect(r?.kind).toBe('explore');
			}
		}
		expect(seen).toEqual(new Set(UNIT_CONVERT_MISTAKES));
	});

	it('writes amounts in Spain notation with singular/plural agreement', () => {
		const texts: string[] = [];
		for (const p of allProblems()) {
			texts.push(question(p), unitConvert.worked(p));
			if (p.type !== 'factor') texts.push(equation(p, false), equation(p, true));
		}
		expectNoMatch(
			texts,
			/\d(km|cm|mm|kg|ml|m|g|l)\b/,
			/\b1 (kilómetros|metros|centímetros|milímetros|kilogramos|gramos|litros|mililitros)\b/,
			/\b([2-9]|\d\d+) (kilómetro|metro|centímetro|milímetro|kilogramo|gramo|litro|mililitro)\b(?!s)/,
			/\b\d\s+L\b/
		);
	});

	it('uses "dividimos entre" for division factor worked explanations', () => {
		const p: UnitConvertProblem = {
			type: 'factor',
			from: 'cm',
			to: 'm',
			options: [
				{ op: 'div', factor: 100 },
				{ op: 'mul', factor: 100 },
				{ op: 'div', factor: 10 },
				{ op: 'div', factor: 1000 }
			]
		};
		expect(unitConvert.worked(p)).toBe('De centímetros a metros subimos a una unidad más grande, así que dividimos entre 100 (:100).');
		expect(unitConvert.worked(p)).not.toMatch(/dividimos por/);
	});

	it('gives accurate missing-zero hints for trailing, single-placeholder, double-placeholder and mixed cases', () => {
		const trail1: UnitConvertProblem = { type: 'mixed', major: 2, from: 'm', remainder: 30, to: 'cm' };
		const trail2: UnitConvertProblem = { type: 'mixed', major: 1, from: 'kg', remainder: 500, to: 'g' };
		const oneGap: UnitConvertProblem = { type: 'mixed', major: 2, from: 'm', remainder: 5, to: 'cm' };
		const twoGaps: UnitConvertProblem = { type: 'mixed', major: 2, from: 'l', remainder: 5, to: 'ml' };
		const both: UnitConvertProblem = { type: 'mixed', major: 2, from: 'kg', remainder: 50, to: 'g' };

		expect(unitConvert.diagnose(trail1, { support: 'independent', work: null, answer: 23 })).toBe('unit-convert:missing-zero');
		expect(unitConvert.diagnose(trail2, { support: 'independent', work: null, answer: 150 })).toBe('unit-convert:missing-zero');
		expect(unitConvert.diagnose(twoGaps, { support: 'independent', work: null, answer: 25 })).toBe('unit-convert:missing-zero');

		expect(unitConvert.hint(trail1, 'unit-convert:missing-zero', 'independent')).not.toMatch(/no llena todas las posiciones/);
		expect(unitConvert.hint(trail2, 'unit-convert:missing-zero', 'independent')).toMatch(/final/);
		expect(unitConvert.hint(oneGap, 'unit-convert:missing-zero', 'independent')).toMatch(/un 0/);
		expect(unitConvert.hint(twoGaps, 'unit-convert:missing-zero', 'independent')).toMatch(/huecos se escriben con ceros/);
		expect(unitConvert.hint(both, 'unit-convert:missing-zero', 'independent')).toMatch(/ni al final/);
	});

	it('needs M8 and X11 Completed', () => {
		expect(prerequisites('m9')).toEqual([
			{ unit: 'm8', mastered: false },
			{ unit: 'x11', mastered: false }
		]);
	});
});

describe('checkInM9', () => {
	it('mixes 8 distinct problems across families and types without repeats', () => {
		for (const seed of [1, 7, 100]) {
			const ps = checkInM9(seed);
			expect(ps).toHaveLength(CHECK_IN_SIZE);
			expect(new Set(ps.map(unitConvert.key)).size).toBe(CHECK_IN_SIZE);
			expect(new Set(ps.map((p) => p.type))).toEqual(new Set(['convert', 'mixed']));
		}
	});
});
