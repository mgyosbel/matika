import { describe, expect, it } from 'vitest';
import { answerLabel, choicesOf, divisibility, hintFor, questionOf, workedDivisibility } from '$lib/activities/divisibility/activity';
import { prerequisites } from '$lib/curriculum/catalogue';
import { unitStatuses } from '$lib/curriculum/status';
import { answerOf, DIVISIBILITY_MISTAKES, divisorsOf, isCorrect, isPrime, type DivisibilityAnswer, type DivisibilityProblem } from '$lib/math/divisibility';
import type { UnitMastery } from '$lib/progress/mastery';
import { BUILT } from './built';
import { checkInX13, CHECK_IN_SIZE, unitX13 } from './x13';

const SUPPORTS = ['guided', 'independent', 'paper'] as const;
const practice = (seed: number) => unitX13(seed).lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'practice' ? [s] : [])));
const problems = (seed: number) => [...practice(seed).map((s) => s.problem), ...checkInX13(seed)];
const EMOJI = /\p{Extended_Pictographic}/u;

function textsOf(p: DivisibilityProblem): string[] {
	const texts = [questionOf(p), workedDivisibility(p)];
	for (const m of DIVISIBILITY_MISTAKES) for (const sup of SUPPORTS) texts.push(divisibility.hint(p, m, sup));
	const r = divisibility.refuerzo!(p);
	if (r) texts.push(r.text);
	return texts;
}

function allTexts(seed: number): string[] {
	const texts: string[] = [];
	for (const l of unitX13(seed).lessons)
		for (const s of l.steps) {
			texts.push(s.text);
			if (s.kind === 'practice') texts.push(...textsOf(s.problem));
		}
	for (const p of checkInX13(seed)) texts.push(...textsOf(p));
	return texts;
}

/** Every wrong answer worth trying: the other choice, nearby counts, and every subset off by one or two options. */
function wrongAnswers(p: DivisibilityProblem): DivisibilityAnswer[] {
	if (p.type === 'relation' || p.type === 'prime')
		return choicesOf(p)
			.map((o) => o.value)
			.filter((v) => !isCorrect(p, v));
	if (p.type === 'count') {
		const c = answerOf(p) as number;
		return [c - 2, c - 1, c + 1, 1, 0].filter((v) => v >= 0 && v !== c);
	}
	const right = answerOf(p) as number[];
	const out: number[][] = [[]];
	for (const o of p.options) {
		out.push(right.includes(o) ? right.filter((x) => x !== o) : [...right, o]);
		for (const q of p.options) if (q > o) out.push(p.options.filter((x) => (x === o || x === q ? !right.includes(x) : right.includes(x))));
	}
	return out.filter((a) => !isCorrect(p, a));
}

describe('unitX13', () => {
	const unit = unitX13(42);

	it('has 4 Lessons of 8–15 Steps that fade support from explore to paper', () => {
		expect(unit.id).toBe('x13');
		expect(unit.lessons).toHaveLength(4);
		const rank = { explore: 0, guided: 1, independent: 2, paper: 3 };
		for (const l of unit.lessons) {
			expect(l.steps.length).toBeGreaterThanOrEqual(8);
			expect(l.steps.length).toBeLessThanOrEqual(15);
			const ranks = l.steps.map((s) => (s.kind === 'explore' ? 0 : rank[s.support]));
			expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
			for (const r of [0, 1, 2, 3]) expect(ranks).toContain(r);
		}
	});

	it('goes multiples → divisors → rules → primes', () => {
		const kinds = unit.lessons.map((l) => new Set(l.steps.flatMap((s) => (s.kind === 'practice' ? [s.problem.type] : []))));
		expect(kinds).toEqual([new Set(['relation', 'pick']), new Set(['relation', 'pick']), new Set(['relation', 'pick']), new Set(['count', 'prime', 'pick'])]);
	});

	it('is tracked, registered and locked until X6 is Mastered', () => {
		expect(BUILT.x13.checkIn).toBeDefined();
		expect(checkInX13(1)).toHaveLength(CHECK_IN_SIZE);
		expect(prerequisites('x13')).toEqual([{ unit: 'x6', mastered: true }]);
		const m = (status: UnitMastery['status']): UnitMastery => ({
			status,
			checkInReady: false,
			checkInAt: null
		});
		const built = new Set(['x6', 'x13']);
		expect(unitStatuses(built, { x6: m('completed') }).x13).toBe('locked');
		expect(unitStatuses(built, { x6: m('mastered') }).x13).toBe('available');
	});

	it('keeps numbers within 100, primes within 50, and never asks whether 1 is prime or composite', () => {
		for (let seed = 0; seed < 100; seed++)
			for (const p of problems(seed)) {
				if (p.type === 'relation') expect(Math.max(p.x, p.y)).toBeLessThanOrEqual(100);
				if (p.type === 'pick') expect(Math.max(...p.options)).toBeLessThanOrEqual(100);
				if (p.type === 'prime' || p.type === 'count') {
					expect(p.n).toBeGreaterThanOrEqual(2);
					expect(p.n).toBeLessThanOrEqual(50);
				}
				if (p.type === 'pick' && p.kind === 'prime') expect(Math.max(...p.options)).toBeLessThanOrEqual(50);
			}
	});

	it('offers the same choices whatever the answer, and grades «pick all» exactly', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				if (p.type === 'relation') expect(choicesOf(p).map((o) => o.label)).toEqual(['Sí', 'No']);
				if (p.type === 'prime') expect(choicesOf(p).map((o) => o.label)).toEqual(['Primo', 'Compuesto']);
				if (p.type === 'pick') {
					const right = answerOf(p) as number[];
					expect(isCorrect(p, right)).toBe(true);
					expect(isCorrect(p, [...right].reverse())).toBe(true);
					for (const o of p.options) {
						expect(isCorrect(p, right.includes(o) ? right.filter((x) => x !== o) : [...right, o])).toBe(false);
						if (p.kind === 'prime') expect(right.includes(o)).toBe(isPrime(o));
					}
				}
			}
	});

	it('gives a hint for every wrong answer that never states the answer, at every support level, and a Refuerzo for every problem', () => {
		for (let seed = 0; seed < 20; seed++)
			for (const p of problems(seed)) {
				for (const w of wrongAnswers(p))
					for (const sup of SUPPORTS) {
						const h = divisibility.hint(p, divisibility.diagnose(p, { support: sup, work: null, answer: w }), sup);
						expect(h).not.toMatch(/dibujo|rectángulo|casilla|cuadrados/i);
						expect(h).not.toMatch(/¡(Sí|No|Son|Es|Tiene)/);
						if (p.type === 'count') expect(h).not.toMatch(new RegExp(`\\b${answerOf(p)} divisores`));
						if (p.type === 'pick') expect(h).not.toContain(answerLabel(p));
						if (p.type === 'prime') expect(h).not.toMatch(new RegExp(`${p.n} es (primo|compuesto)`));
					}
				const r = divisibility.refuerzo!(p);
				expect(r?.kind === 'explore' && r.widget).toBeTruthy();
			}
	});

	it('diagnoses every mistake somewhere, each with its own hint', () => {
		const seen = new Set<string>();
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed))
				for (const w of wrongAnswers(p))
					seen.add(
						divisibility.diagnose(p, {
							support: 'independent',
							work: null,
							answer: w
						})
					);
		for (const m of DIVISIBILITY_MISTAKES) expect(seen).toContain(m);
		const p: DivisibilityProblem = {
			type: 'pick',
			kind: 'prime',
			n: 0,
			options: [1, 4, 7, 9, 11, 13, 15, 23]
		};
		const hints = ['divisibility:one-prime', 'divisibility:even-prime', 'divisibility:missed', 'divisibility:extra'].map((m) => hintFor(p, m as never));
		expect(new Set(hints).size).toBe(hints.length);
	});

	it('gives a Worked explanation that ends at the answer', () => {
		for (let seed = 0; seed < 30; seed++)
			for (const p of problems(seed)) {
				const w = workedDivisibility(p);
				if (p.type === 'relation') expect(w.endsWith(`¡${answerLabel(p)}!`)).toBe(true);
				if (p.type === 'prime') expect(w.endsWith(answerLabel(p) === 'Primo' ? '¡Es primo!' : '¡Es compuesto!')).toBe(true);
				if (p.type === 'count') expect(w.endsWith(`¡Tiene ${divisorsOf(p.n).length} divisores!`)).toBe(true);
				if (p.type === 'pick') expect(w).toMatch(/¡Son el \d+(, el \d+)* y el \d+!$/);
			}
		expect(workedDivisibility({ type: 'relation', rel: 'multiple', x: 28, y: 4 })).toBe(
			'28 : 4 = 7, resto 0. El resto es 0, así que 28 es múltiplo de 4. ¡Sí!'
		);
		expect(workedDivisibility({ type: 'relation', rel: 'divisor', x: 4, y: 30 })).toBe(
			'30 : 4 = 7, resto 2. El resto no es 0, así que 4 no es divisor de 30. ¡No!'
		);
		expect(workedDivisibility({ type: 'relation', rel: 'multiple', x: 4, y: 28 })).toBe(
			'4 es más pequeño que 28, así que no está en la tabla del 28: 4 no es múltiplo de 28. Al revés sí: 28 es múltiplo de 4. ¡No!'
		);
		expect(workedDivisibility({ type: 'relation', rel: 'divisor', x: 28, y: 4 })).toBe(
			'28 es mayor que 4, así que no cabe en 4: 28 no es divisor de 4. Al revés sí: 4 es divisor de 28. ¡No!'
		);
		expect(workedDivisibility({ type: 'relation', rel: 'divisible', x: 73, y: 3 })).toBe(
			'Suma sus cifras: 7 + 3 = 10. El 10 no está en la tabla del 3, así que 73 no es divisible entre 3. ¡No!'
		);
		expect(workedDivisibility({ type: 'count', n: 7 })).toBe('Las parejas que multiplicadas dan 7 son 1 × 7. Sus divisores son 1 y 7. ¡Tiene 2 divisores!');
	});

	it('keeps «múltiplo de», «divisor de» and «divisible entre» true in every sentence that states one', () => {
		const re = /(\d+) (es|no es) (múltiplo de|divisor de|divisible entre) (\d+)/g;
		for (const seed of [0, 1, 7, 42])
			for (const t of allTexts(seed))
				for (const m of t.matchAll(re)) {
					const [x, y] = [Number(m[1]), Number(m[4])];
					const fact = m[3] === 'divisor de' ? y % x === 0 : x % y === 0;
					expect(fact, `${m[0]} in «${t}»`).toBe(m[2] === 'es');
				}
	});

	it('states only true facts in the L3 rule demos', () => {
		const texts = unit.lessons[2].steps.flatMap((st) => (st.kind === 'explore' ? [st.text] : []));
		expect(texts[0]).toContain('74 acaba en 4: es divisible entre 2.');
		expect(74 % 2).toBe(0);
		expect(texts[1]).toContain('85 acaba en 5: es divisible entre 5, pero no entre 10.');
		expect([85 % 5, 85 % 10 === 0]).toEqual([0, false]);
		expect(texts[2]).toContain('57: 5 + 7 = 12, y 12 está en la tabla del 3, así que 57 es divisible entre 3.');
		expect([5 + 7, 57 % 3]).toEqual([12, 0]);
		expect(texts[2]).toContain('13 acaba en 3, pero 1 + 3 = 4: 13 no es divisible entre 3.');
		expect(13 % 3).not.toBe(0);
	});

	it('never calls 1 prime or composite, and uses singular and plural right', () => {
		const all = [0, 1, 7].flatMap(allTexts).join('\n');
		expect(all).not.toMatch(/\b1 es (primo|compuesto)|\b1 divisores\b|\btiene [2-9] divisor\b|el 1 (es|son) (un número )?primo/);
		expect(all).not.toMatch(/\bla múltiplo|\bla divisor|\bel múltiplos|\blos divisor\b/);
	});

	it('writes no emoji and «×» and «:» only', () => {
		for (const seed of [0, 1, 7]) {
			const all = allTexts(seed).join('\n');
			expect(all).not.toMatch(EMOJI);
			expect(all).not.toMatch(/\d ?[x*÷/] ?\d/);
		}
	});
});
