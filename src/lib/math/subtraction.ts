export type SubtractionProblem = { minuend: number; subtrahend: number };

export type SubtractionMistake =
	| 'correct'
	| 'smaller-from-larger'
	| 'forgot-to-reduce'
	| 'wrong-column'
	| 'unknown';

function rng(seed: number) {
	let s = (seed * 2654435761 + 1) >>> 0;
	return () => {
		s = (s * 1664525 + 1013904223) >>> 0;
		return s / 2 ** 32;
	};
}

const digits = (n: number) => String(n).split('').reverse().map(Number);

/** RAE: no separator up to 4 digits (5024); a narrow no-break space from 5 digits (12\u202f345). */
export function formatNumber(n: number): string {
	const s = String(n);
	return s.length <= 4 ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
}

/** 2-digit minus 2-digit where the units column needs Regrouping. */
export function generateRegroupingSubtraction(seed: number): SubtractionProblem {
	const r = rng(seed);
	const pick = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
	for (;;) {
		const minuend = pick(30, 98);
		const subtrahend = pick(11, minuend - 10);
		const mu = minuend % 10;
		const su = subtrahend % 10;
		if (mu < su && su - mu !== 5 && minuend - subtrahend >= 10) return { minuend, subtrahend };
	}
}

/** Column indexes (0 = units) whose top digit is too small without Regrouping. */
export function regroupingColumns(minuend: number, subtrahend: number): number[] {
	const top = digits(minuend);
	const bottom = digits(subtrahend);
	const cols: number[] = [];
	let borrowed = 0;
	for (let i = 0; i < top.length; i++) {
		const t = top[i] - borrowed;
		const b = bottom[i] ?? 0;
		borrowed = t < b ? 1 : 0;
		if (borrowed) cols.push(i);
	}
	return cols;
}

function columnwise(minuend: number, subtrahend: number, f: (t: number, b: number, i: number) => number) {
	const top = digits(minuend);
	const bottom = digits(subtrahend);
	return top.reduce((acc, t, i) => acc + f(t, bottom[i] ?? 0, i) * 10 ** i, 0);
}

/** The child's Regrouping marks, by place value (0 = units). */
export type RegroupingMarks = { crossed: number[]; reduced: Record<number, number | undefined> };

export type MarksCheck = 'ok' | 'missing-cross' | 'wrong-cross' | 'missing-reduced' | 'wrong-reduced';

/**
 * Places that lend in a Regrouping, mapped to the single digit written above them: the original
 * digit minus one. A ten received later is implied, never written (432 − 178: tens 3 → 2, not 12).
 * A 0 must first receive ten, so it becomes 9.
 */
export function expectedReduced(minuend: number, subtrahend: number): Map<number, number> {
	const top = digits(minuend);
	const receivers = new Set(regroupingColumns(minuend, subtrahend));
	const out = new Map<number, number>();
	for (const r of receivers) {
		const lender = r + 1;
		out.set(lender, (top[lender] + 9) % 10);
	}
	return out;
}

export function checkMarks(minuend: number, subtrahend: number, marks: RegroupingMarks): MarksCheck {
	const expected = expectedReduced(minuend, subtrahend);
	const crossed = new Set(marks.crossed);
	if ([...crossed].some((p) => !expected.has(p))) return 'wrong-cross';
	if ([...expected.keys()].some((p) => !crossed.has(p))) return 'missing-cross';
	for (const [p, d] of expected) {
		if (marks.reduced[p] === undefined) return 'missing-reduced';
		if (marks.reduced[p] !== d) return 'wrong-reduced';
	}
	return 'ok';
}

/** Every column taken as smaller-from-larger, never regrouping. */
export function smallerFromLarger(minuend: number, subtrahend: number): number {
	return columnwise(minuend, subtrahend, (t, b) => Math.abs(t - b));
}

/** Regrouped where needed, but no lending digit was reduced. */
export function forgotToReduce(minuend: number, subtrahend: number): number {
	const needs = new Set(regroupingColumns(minuend, subtrahend));
	return columnwise(minuend, subtrahend, (t, b, i) => (needs.has(i) ? t + 10 : t) - b);
}

/** Answers where, in some columns needing Regrouping, the child flipped the digits instead (at least one). */
function partlySmallerFromLarger(minuend: number, subtrahend: number): Set<number> {
	const top = digits(minuend);
	const bottom = digits(subtrahend);
	const out = new Set<number>();
	const walk = (i: number, lent: number, acc: number, flipped: boolean) => {
		if (i === top.length) return void (flipped && out.add(acc));
		const t = top[i] - lent;
		const b = bottom[i] ?? 0;
		if (t >= b) return walk(i + 1, 0, acc + (t - b) * 10 ** i, flipped);
		walk(i + 1, 1, acc + (t + 10 - b) * 10 ** i, flipped);
		walk(i + 1, 0, acc + Math.abs(t - b) * 10 ** i, true);
	};
	walk(0, 0, 0, false);
	return out;
}

/** Answers where one lending column was left alone and a different column was reduced instead. */
function wrongColumnAnswers(minuend: number, subtrahend: number): Set<number> {
	const top = digits(minuend);
	const bottom = digits(subtrahend);
	const receivers = regroupingColumns(minuend, subtrahend);
	const out = new Set<number>();
	for (const r of receivers) {
		for (let j = 1; j < top.length; j++) {
			if (j === r + 1) continue;
			const cols = top.map((t, i) => {
				const lent = receivers.filter((x) => x + 1 === i && x !== r).length + (i === j ? 1 : 0);
				return t + (receivers.includes(i) ? 10 : 0) - lent - (bottom[i] ?? 0);
			});
			if (cols.every((d) => d >= 0 && d <= 9)) out.add(cols.reduce((a, d, i) => a + d * 10 ** i, 0));
		}
	}
	return out;
}

export function diagnoseSubtraction(minuend: number, subtrahend: number, answer: number): SubtractionMistake {
	if (answer === minuend - subtrahend) return 'correct';
	if (answer === smallerFromLarger(minuend, subtrahend)) return 'smaller-from-larger';
	if (answer === forgotToReduce(minuend, subtrahend)) return 'forgot-to-reduce';
	if (partlySmallerFromLarger(minuend, subtrahend).has(answer)) return 'smaller-from-larger';
	if (wrongColumnAnswers(minuend, subtrahend).has(answer)) return 'wrong-column';
	return 'unknown';
}

/** Problem templates for Unit S7a. None has a zero to cross (that is S7b). */
export type SubtractionTemplate = 'one-regrouping' | 'two-regroupings' | 'four-digits';

const TEMPLATES: Record<SubtractionTemplate, { digits: number; ok: (cols: number[], place?: number) => boolean }> = {
	'one-regrouping': { digits: 3, ok: (c, place) => c.length === 1 && c[0] < 2 && (place === undefined || c[0] === place) },
	'two-regroupings': { digits: 3, ok: (c) => c.length === 2 && c[0] === 0 && c[1] === 1 },
	'four-digits': { digits: 4, ok: (c) => c.length >= 2 }
};

/** A fresh problem for `template`; `place` pins the single Regrouping of 'one-regrouping' (0 = units, 1 = tens). */
export function generateSubtraction(template: SubtractionTemplate, seed: number, place?: number): SubtractionProblem {
	const r = rng(seed);
	const { digits: n, ok } = TEMPLATES[template];
	const lo = 10 ** (n - 1);
	const pickDigit = (min: number) => min + Math.floor(r() * (10 - min));
	const number = (min: number) =>
		Array.from({ length: n }, (_, i) => pickDigit(i === 0 ? 1 : min)).reduce((a, d) => a * 10 + d, 0);
	for (;;) {
		const minuend = number(1);
		const subtrahend = number(0);
		if (minuend - subtrahend < lo || !ok(regroupingColumns(minuend, subtrahend), place)) continue;
		const mistakes = [smallerFromLarger(minuend, subtrahend), forgotToReduce(minuend, subtrahend)];
		if (new Set([minuend - subtrahend, ...mistakes]).size !== 3) continue;
		if (diagnoseSubtraction(minuend, subtrahend, mistakes[1]) !== 'forgot-to-reduce') continue;
		return { minuend, subtrahend };
	}
}
