export type SubtractionProblem = { minuend: number; subtrahend: number };

export type SubtractionMistake = 'correct' | 'smaller-from-larger' | 'forgot-to-reduce' | 'unknown';

function rng(seed: number) {
	let s = (seed * 2654435761 + 1) >>> 0;
	return () => {
		s = (s * 1664525 + 1013904223) >>> 0;
		return s / 2 ** 32;
	};
}

const digits = (n: number) => String(n).split('').reverse().map(Number);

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

/** Places that lend in a Regrouping, mapped to the digit that should be written above them. */
export function expectedReduced(minuend: number, subtrahend: number): Map<number, number> {
	const top = digits(minuend);
	const receivers = new Set(regroupingColumns(minuend, subtrahend));
	const out = new Map<number, number>();
	for (const r of receivers) {
		const lender = r + 1;
		out.set(lender, top[lender] - 1 + (receivers.has(lender) ? 10 : 0));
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

export function diagnoseSubtraction(minuend: number, subtrahend: number, answer: number): SubtractionMistake {
	if (answer === minuend - subtrahend) return 'correct';
	if (answer === columnwise(minuend, subtrahend, (t, b) => Math.abs(t - b))) return 'smaller-from-larger';
	const needs = new Set(regroupingColumns(minuend, subtrahend));
	if (answer === columnwise(minuend, subtrahend, (t, b, i) => (needs.has(i) ? t + 10 : t) - b))
		return 'forgot-to-reduce';
	return 'unknown';
}
