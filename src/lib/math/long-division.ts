import { between, pick, rng as makeRng } from './random';

export type LongDivProblem = {
	type: 'galera';
	dividend: number;
	divisor: number;
	/** When true, Reto/Paper states the division is exact and asks only for cociente. */
	askExactOnly?: boolean;
	/** Optional story context for word problems. */
	story?: string;
	/** Unit label for story answer (e.g. 'lápices', 'cajas'). */
	unit?: string;
};

export type LongDivParsedAnswer = { q: number; r: number };

export type LongDivMistake =
	| 'long-division:forgotten-zero'
	| 'long-division:forgotten-bring-down'
	| 'long-division:remainder-ge-divisor'
	| 'long-division:subtraction-slip'
	| 'long-division:wrong-quotient-fact'
	| 'long-division:check-mismatch';

export type GaleraStep = {
	kind: 'subtract' | 'zero';
	startCol: number;
	endCol: number;
	partialDividend: number;
	quotientDigit: number;
	product: number;
	remainder: number;
	broughtDown: number | null;
	broughtDownCol: number | null;
};

export type GaleraPlan = {
	dividend: number;
	divisor: number;
	dividendDigits: number[];
	/** Number of initial digits taken before the first quotient digit (> 1 draws el arco). */
	initialTake: number;
	quotient: number;
	remainder: number;
	steps: GaleraStep[];
};

/** Computes the full-layout (con resta escrita) galera plan for any dividend >= 0 and divisor >= 1. */
export function solveGalera(dividend: number, divisor: number): GaleraPlan {
	const dividendDigits = String(dividend)
		.split('')
		.map((d) => Number(d));
	const n = dividendDigits.length;

	let initialTake = 1;
	let partial = dividendDigits[0];
	while (partial < divisor && initialTake < n) {
		partial = partial * 10 + dividendDigits[initialTake];
		initialTake++;
	}

	const steps: GaleraStep[] = [];
	let startCol = 0;
	let endCol = initialTake - 1;

	while (true) {
		const quotientDigit = Math.floor(partial / divisor);
		const product = quotientDigit * divisor;
		const remainder = partial - product;
		const hasNext = endCol + 1 < n;
		const broughtDown = hasNext ? dividendDigits[endCol + 1] : null;
		const broughtDownCol = hasNext ? endCol + 1 : null;

		steps.push({
			kind: quotientDigit === 0 ? 'zero' : 'subtract',
			startCol,
			endCol,
			partialDividend: partial,
			quotientDigit,
			product,
			remainder,
			broughtDown,
			broughtDownCol
		});

		if (!hasNext) break;
		endCol++;
		partial = remainder * 10 + dividendDigits[endCol];
		startCol = Math.max(0, endCol - String(partial).length + 1);
	}

	return {
		dividend,
		divisor,
		dividendDigits,
		initialTake,
		quotient: Math.floor(dividend / divisor),
		remainder: dividend % divisor,
		steps
	};
}

/** Formats the division check (prueba de la división) per ADR 0005 and GLOSSARY. */
export function formatPrueba(q: number, divisor: number, r: number, dividend: number): string {
	return `${q}\u00a0×\u00a0${divisor}\u00a0+\u00a0${r}\u00a0=\u00a0${dividend}`;
}

export function encodeLongDivAnswer(q: number, r: number): string {
	return JSON.stringify({ q, r });
}

export function parseLongDivAnswer(raw: string | null | undefined): LongDivParsedAnswer | null {
	if (!raw) return null;
	try {
		const parsed = JSON.parse(raw) as unknown;
		if (
			typeof parsed === 'object' &&
			parsed !== null &&
			'q' in parsed &&
			'r' in parsed &&
			typeof (parsed as { q: unknown }).q === 'number' &&
			typeof (parsed as { r: unknown }).r === 'number' &&
			Number.isInteger((parsed as { q: number }).q) &&
			Number.isInteger((parsed as { r: number }).r)
		) {
			return { q: (parsed as { q: number }).q, r: (parsed as { r: number }).r };
		}
		return null;
	} catch {
		return null;
	}
}

export function isLongDivCorrect(problem: LongDivProblem, raw: string | null): boolean {
	const parsed = parseLongDivAnswer(raw);
	if (!parsed) return false;
	const trueQ = Math.floor(problem.dividend / problem.divisor);
	const trueR = problem.dividend % problem.divisor;
	if (problem.askExactOnly && trueR === 0) return parsed.q === trueQ;
	return parsed.q === trueQ && parsed.r === trueR;
}

export function diagnoseLongDiv(
	problem: LongDivProblem,
	answer: LongDivParsedAnswer
): LongDivMistake {
	const trueQ = Math.floor(problem.dividend / problem.divisor);
	const trueR = problem.dividend % problem.divisor;

	const withoutZeros = Number(String(trueQ).replace(/0/g, ''));
	if (String(trueQ).includes('0') && answer.q === withoutZeros) {
		return 'long-division:forgotten-zero';
	}
	const trueQStr = String(trueQ);
	const ansQStr = String(answer.q);
	if (answer.q > 0 && ansQStr.length < trueQStr.length && trueQStr.startsWith(ansQStr)) {
		return 'long-division:forgotten-bring-down';
	}
	if (answer.r >= problem.divisor) {
		return 'long-division:remainder-ge-divisor';
	}
	if (answer.q === trueQ && answer.r !== trueR && answer.r >= 0) {
		return 'long-division:subtraction-slip';
	}
	if (answer.q !== trueQ) {
		return 'long-division:wrong-quotient-fact';
	}
	return 'long-division:check-mismatch';
}

export function generateX9Exact2(seed: number): LongDivProblem {
	const rng = makeRng(seed);
	const divisor = between(rng, 2, 9);
	const minQ = Math.ceil(20 / divisor);
	const maxQ = Math.floor(99 / divisor);
	const q = between(rng, Math.max(minQ, 11), Math.min(maxQ, 49));
	return { type: 'galera', dividend: q * divisor, divisor, askExactOnly: true };
}

export function generateX9Exact3(seed: number, requireArc = false): LongDivProblem {
	const rng = makeRng(seed);
	for (let tries = 0; tries < 100; tries++) {
		const divisor = between(rng, 2, 9);
		const minQ = Math.ceil(100 / divisor);
		const maxQ = Math.floor(999 / divisor);
		const q = between(rng, minQ, maxQ);
		if (String(q).includes('0')) continue;
		const dividend = q * divisor;
		const firstDigit = Number(String(dividend)[0]);
		if (requireArc && firstDigit >= divisor) continue;
		return { type: 'galera', dividend, divisor, askExactOnly: true };
	}
	return { type: 'galera', dividend: 144, divisor: 4, askExactOnly: true };
}

export function generateX9Remainder(seed: number, digits: 2 | 3 = 3): LongDivProblem {
	const rng = makeRng(seed);
	for (let tries = 0; tries < 100; tries++) {
		const divisor = between(rng, 3, 9);
		const min = digits === 2 ? 25 : 105;
		const max = digits === 2 ? 98 : 899;
		const dividend = between(rng, min, max);
		if (dividend % divisor === 0) continue;
		const q = Math.floor(dividend / divisor);
		if (digits === 3 && String(q).includes('0')) continue;
		return { type: 'galera', dividend, divisor, askExactOnly: false };
	}
	return { type: 'galera', dividend: 257, divisor: 6, askExactOnly: false };
}

export function generateX9ZeroQuotient(seed: number): LongDivProblem {
	const rng = makeRng(seed);
	for (let tries = 0; tries < 100; tries++) {
		const divisor = between(rng, 2, 9);
		const q = between(rng, 1, 9) * 100 + between(rng, 1, 9);
		const r = rng() < 0.5 ? 0 : between(rng, 1, divisor - 1);
		const dividend = q * divisor + r;
		if (dividend >= 100 && dividend <= 999) {
			return { type: 'galera', dividend, divisor, askExactOnly: r === 0 };
		}
	}
	return { type: 'galera', dividend: 618, divisor: 3, askExactOnly: true };
}

const STORIES: {
	text: (total: number, d: number) => string;
	unit: string;
}[] = [
	{
		text: (t, d) => `En clase hay ${t}\u00a0lápices para repartir en partes iguales entre ${d}\u00a0estuches. ¿Cuántos lápices van en cada estuche?`,
		unit: 'lápices'
	},
	{
		text: (t, d) => `Una panadera hornea ${t}\u00a0magdalenas y las guarda en cajas de ${d}. ¿Cuántas cajas llena?`,
		unit: 'cajas'
	},
	{
		text: (t, d) => `Se reparten ${t}\u00a0pegatinas en partes iguales entre ${d}\u00a0grupos. ¿Cuántas pegatinas recibe cada grupo?`,
		unit: 'pegatinas'
	},
	{
		text: (t, d) => `Un agricultor mete ${t}\u00a0naranjas en bolsas de ${d}. ¿Cuántas bolsas completas prepara?`,
		unit: 'bolsas'
	}
];

export function generateX9Story(seed: number): LongDivProblem {
	const rng = makeRng(seed);
	const base = rng() < 0.5 ? generateX9Exact3(seed + 17) : generateX9Remainder(seed + 31, 3);
	const s = pick(rng, STORIES);
	return {
		...base,
		story: s.text(base.dividend, base.divisor),
		unit: s.unit
	};
}

const MULT10_DIVISORS = [20, 30, 40, 50, 60, 70, 80, 90];
const EASY_2DIGIT_DIVISORS = [11, 12, 21, 22, 31, 32, 41, 42];

function makeTwoDigitProblem(
	rng: () => number,
	divisor: number,
	exactOnly: boolean | undefined,
	minDividend = 100,
	maxDividend = 9999
): LongDivProblem {
	const exact = exactOnly !== undefined ? exactOnly : rng() < 0.5;
	const minQ = Math.max(11, Math.ceil(minDividend / divisor));
	const maxQ = Math.min(399, Math.floor((maxDividend - (exact ? 0 : divisor - 1)) / divisor));
	const q = between(rng, minQ, Math.max(minQ, maxQ));
	const r = exact ? 0 : between(rng, 1, divisor - 1);
	return { type: 'galera', dividend: q * divisor + r, divisor, askExactOnly: exact };
}

export function generateX10Mult10(seed: number, exactOnly?: boolean): LongDivProblem {
	const rng = makeRng(seed);
	const divisor = pick(rng, MULT10_DIVISORS);
	return makeTwoDigitProblem(rng, divisor, exactOnly, 120, 4999);
}

export function generateX10Easy(seed: number, exactOnly?: boolean): LongDivProblem {
	const rng = makeRng(seed);
	const divisor = pick(rng, EASY_2DIGIT_DIVISORS);
	return makeTwoDigitProblem(rng, divisor, exactOnly, 120, 4999);
}

export function generateX10General(seed: number, exactOnly?: boolean): LongDivProblem {
	const rng = makeRng(seed);
	const divisor = between(rng, 13, 49);
	return makeTwoDigitProblem(rng, divisor, exactOnly, 150, 9999);
}

export function generateX10ZeroQuotient(seed: number): LongDivProblem {
	const rng = makeRng(seed);
	for (let tries = 0; tries < 100; tries++) {
		const divisor = rng() < 0.5 ? pick(rng, EASY_2DIGIT_DIVISORS) : between(rng, 13, 49);
		const q = between(rng, 1, 9) * 100 + between(rng, 1, 9);
		const r = rng() < 0.5 ? 0 : between(rng, 1, divisor - 1);
		const dividend = q * divisor + r;
		if (dividend >= 1000 && dividend <= 9999) {
			return { type: 'galera', dividend, divisor, askExactOnly: r === 0 };
		}
	}
	return { type: 'galera', dividend: 2424, divisor: 12, askExactOnly: true };
}

const X10_STORIES: {
	text: (total: number, d: number) => string;
	unit: string;
}[] = [
	{
		text: (t, d) =>
			`En una excursión van ${t}\u00a0estudiantes en autobuses de ${d}\u00a0plazas. ¿Cuántos autobuses se llenan?`,
		unit: 'autobuses'
	},
	{
		text: (t, d) =>
			`Una editorial empaqueta ${t}\u00a0libros en cajas de ${d}\u00a0ejemplares. ¿Cuántas cajas completas prepara?`,
		unit: 'cajas'
	},
	{
		text: (t, d) =>
			`Se reparten ${t}\u00a0canicas en partes iguales entre ${d}\u00a0bolsas. ¿Cuántas canicas van en cada bolsa?`,
		unit: 'canicas'
	},
	{
		text: (t, d) =>
			`Un teatro tiene ${t}\u00a0entradas para repartir en filas de ${d}\u00a0butacas. ¿Cuántas filas completas se ocupan?`,
		unit: 'filas'
	}
];

export function generateX10Story(seed: number): LongDivProblem {
	const rng = makeRng(seed);
	const base = rng() < 0.5 ? generateX10Easy(seed + 17) : generateX10General(seed + 31);
	const s = pick(rng, X10_STORIES);
	return {
		...base,
		story: s.text(base.dividend, base.divisor),
		unit: s.unit
	};
}
