import { describe, expect, it } from 'vitest';
import { hintFor, powers, refuerzoOf, sayQuestion, workedPower } from '$lib/activities/powers/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { formatNumber } from '$lib/math/format';
import { answerOf, inScope, isCorrect, POWER_MISTAKES, powerOf, READING, READINGS, readPower, type PowerProblem } from '$lib/math/powers';
import type { UnitMastery } from '$lib/progress/mastery';
import { BUILT } from './built';
import { checkInX14, CHECK_IN_SIZE, powerKey, unitX14 } from './x14';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitX14(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInX14(seed)];
const EMOJI = /\p{Extended_Pictographic}/u;
const SUPERSCRIPT = /[⁰¹²³⁴⁵⁶⁷⁸⁹]/;

function textsOf(p: PowerProblem): string[] {
	const texts = [sayQuestion(p), workedPower(p), refuerzoOf(p).text];
	for (const m of POWER_MISTAKES) for (const sup of SUPPORTS) texts.push(powers.hint(p, m, sup));
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitX14(seed).lessons)
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	for (const p of checkInX14(seed)) texts.push(...textsOf(p));
	return texts;
}

/** Every wrong answer worth trying: each mistake's answer, neighbours, and the other readings. */
function wrongAnswers(p: PowerProblem): number[] {
	if (p.type === 'read') return READINGS.map((o) => o.value).filter((v) => v !== p.e);
	if (p.type === 'exponent') return [p.n - 1, p.n + 1, p.b, 1, 7].filter((v) => v !== p.n);
	const { b, e } = p;
	const v = powerOf(b, e);
	return [b * e, b + e, powerOf(e, b), powerOf(b, e - 1), powerOf(b, e + 1), v - 1, v + 1].filter((a) => a !== v && a <= 99999);
}

describe('unitX14', () => {
	const unit = unitX14(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('x14');
		expect(unit.lessons.map((l) => l.title)).toEqual(['Cuadrados', 'Cubos', 'Base y exponente', 'Potencias de 10']);
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			for (const r of [0, 1, 2, 3]) expect(ranks).toContain(r);
		}
	});

	it('is tracked, registered and locked until X4 is Completed', () => {
		expect(BUILT.x14.checkIn).toBeDefined();
		expect(checkInX14(1)).toHaveLength(CHECK_IN_SIZE);
		expect(new Set(checkInX14(1).map(powers.key)).size).toBe(CHECK_IN_SIZE);
		expect(prerequisites('x14')).toEqual([{ unit: 'x4', mastered: false }]);
		const m = (status: UnitMastery['status']): UnitMastery => ({ status, checkInReady: false, checkInAt: null });
		const built = new Set(['x4', 'x14']);
		expect(unitStatuses(built, {}).x14).toBe('locked');
		expect(unitStatuses(built, { x4: m('completed') }).x14).toBe('available');
	});

	it('keeps every power in scope (squares to 10², cubes to 5³, powers of 10 to 10⁴)', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed)) expect(inScope(p.b, p.type === 'exponent' ? p.n : p.e)).toBe(true);
	});

	it('offers the same four readings whatever the answer, each a different exponent', () => {
		for (const r of READINGS) expect(READING[r.value]).toBe(r.label);
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed))
				if (p.type === 'read') expect(READINGS.filter((o) => isCorrect(p, o.value))).toHaveLength(1);
	});

	it('gives a hint for every wrong answer that never states the answer, at every support level, and a Refuerzo for every problem', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				const a = answerOf(p);
				for (const w of wrongAnswers(p))
					for (const sup of SUPPORTS) {
						const h = powers.hint(p, powers.diagnose(p, { support: sup, work: null, answer: w }), sup);
						expect(h).not.toMatch(/dibujo|puntos|capas|cubos/i);
						expect(h).not.toMatch(/¡/);
						if (p.type === 'value') expect(h).not.toMatch(new RegExp(`(^|[^\\d\u202f])${formatNumber(a)}(?![\\d\u202f])`));
						if (p.type === 'exponent') expect(h).not.toMatch(new RegExp(`exponente (es )?${a}\\b|${a} veces`));
						if (p.type === 'read') expect(h).not.toContain(readPower(p.b, p.e));
					}
				const r = powers.refuerzo!(p);
				expect(r?.kind === 'explore' && r.widget).toBeTruthy();
			}
	});

	it('never asks the same power twice in a Lesson with the same kind of question', () => {
		for (let seed = 0; seed < 300; seed++)
			for (const l of unitX14(seed).lessons) {
				const keys = l.steps.flatMap((s) => (s.kind === 'practice' ? [`${s.problem.type}:${powerKey(s.problem)}`] : []));
				expect(new Set(keys).size, `${l.id} seed ${seed}: ${keys}`).toBe(keys.length);
			}
	});

	it('practises all four readings in L3, and only base 10 in L4', () => {
		for (let seed = 0; seed < 300; seed++) {
			const [, , l3, l4] = unitX14(seed).lessons;
			const reads = l3.steps.flatMap((s) => (s.kind === 'practice' && s.problem.type === 'read' ? [s.problem.e] : []));
			expect(reads).toHaveLength(3);
			expect(reads).toContain(4);
			expect(reads).toContain(5);
			expect(reads.filter((e) => e === 2 || e === 3)).toHaveLength(1);
			for (const s of l4.steps) if (s.kind === 'practice') expect(s.problem.b).toBe(10);
			const kinds = new Set(l4.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type] : [])));
			expect(kinds).toEqual(new Set(['value', 'exponent', 'read']));
		}
	});

	it('sends the reading hint back to the exponent without naming any reading', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed))
				if (p.type === 'read')
					for (const sup of SUPPORTS) {
						const h = powers.hint(p, 'powers:misread', sup);
						expect(h).toContain('exponente');
						for (const r of READINGS) expect(h).not.toContain(r.label);
					}
	});

	it('diagnoses every mistake somewhere', () => {
		const seen = new Set<string>();
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed)) for (const w of wrongAnswers(p)) seen.add(powers.diagnose(p, { support: 'independent', work: null, answer: w }));
		for (const m of POWER_MISTAKES) expect(seen).toContain(m);
		const p: PowerProblem = { type: 'value', b: 4, e: 3 };
		const hints = ['powers:base-times-exponent', 'powers:swapped', 'powers:factor-off', 'powers:added', 'powers:unknown'].map((m) => hintFor(p, m as never));
		expect(new Set(hints).size).toBe(hints.length);
	});

	it('gives a Worked explanation that ends at the answer', () => {
		expect(workedPower({ type: 'value', b: 4, e: 2 })).toBe('4 al cuadrado es 4 × 4 = 16. ¡4 al cuadrado es 16!');
		expect(workedPower({ type: 'value', b: 3, e: 4 })).toBe('3 a la cuarta es 3 × 3 × 3 × 3. Multiplica de dos en dos: 3 × 3 = 9, 9 × 3 = 27, 27 × 3 = 81. ¡3 a la cuarta es 81!');
		expect(workedPower({ type: 'value', b: 10, e: 4 })).toContain('1000 × 10 = 10\u202f000. Es un 1 seguido de 4 ceros.');
		expect(workedPower({ type: 'exponent', b: 5, n: 3 })).toBe('El 5 se multiplica 3 veces, así que 5 × 5 × 5 es 5 al cubo. ¡El exponente es 3!');
		expect(workedPower({ type: 'read', b: 3, e: 4 })).toBe('El exponente es 4, así que se lee «tres a la cuarta». ¡A la cuarta!');
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed)) if (p.type === 'value') expect(workedPower(p).endsWith(`es ${formatNumber(answerOf(p))}!`)).toBe(true);
	});

	it('states only true powers in every sentence', () => {
		const re = /(\d+) (al cuadrado|al cubo|a la cuarta|a la quinta) es (\d+(?:\u202f\d{3})*)(?![\d\u202f]| ×)/g;
		const exp: Record<string, number> = { 'al cuadrado': 2, 'al cubo': 3, 'a la cuarta': 4, 'a la quinta': 5 };
		for (const seed of [0, 1, 7, 42])
			for (const t of allTexts(seed))
				for (const m of t.matchAll(re)) expect(Number(m[3].replace(/\u202f/g, '')), `${m[0]} in «${t}»`).toBe(powerOf(Number(m[1]), exp[m[2]]));
	});

	it('speaks no superscript or emoji, writes «×» for times, and uses singular and plural right', () => {
		for (const seed of [0, 1, 7]) {
			const all = allTexts(seed).join('\n');
			expect(all).not.toMatch(EMOJI);
			expect(all).not.toMatch(SUPERSCRIPT);
			expect(all).not.toMatch(/\d ?[x*÷/^] ?\d/);
			expect(all).not.toMatch(/\b1 (veces|ceros|capas|filas|factores)\b|\b([2-9]|\d\d) (vez|cero|capa|fila|factor)\b/);
		}
	});
});
