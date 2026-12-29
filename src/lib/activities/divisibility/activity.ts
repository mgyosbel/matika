import type { Activity, Step } from '$lib/engine/types';
import {
	answerOf,
	diagnose,
	digitsOf,
	digitSum,
	DIVISIBILITY_MISTAKES,
	divisorsOf,
	holds,
	isComposite,
	isCorrect,
	isRuleDivisor,
	lastDigit,
	PRIME,
	PRIME_OPTIONS,
	RULE_DIGITS,
	rectanglesOf,
	YES_NO,
	type DivisibilityAnswer,
	type DivisibilityMistake,
	type DivisibilityProblem,
	type PickKind,
	type Rel
} from '$lib/math/divisibility';

/**
 * Demo Widgets: the multiples of n up to `upto` (the table of n, `mark` boxed), the rectangles that n squares make
 * (one per pair of divisors), or a number with the digits its divisibility rule by d looks at.
 */
export type DivisibilityDemo =
	{ type: 'multiples'; n: number; upto: number; mark?: number } | { type: 'rects'; n: number } | { type: 'rule'; n: number; d: 2 | 3 | 5 | 10 };

export type DivisibilityStep = Step<DivisibilityProblem, DivisibilityDemo>;

const PHRASE: Record<Rel, string> = {
	multiple: 'múltiplo de',
	divisor: 'divisor de',
	divisible: 'divisible entre'
};
const PLURAL: Record<PickKind, string> = {
	multiple: 'múltiplos',
	divisor: 'divisores',
	prime: 'números primos'
};

/** «1, 2 y 3». */
export const listText = (xs: (number | string)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
/** «el 1, el 2 y el 3». */
const theList = (xs: number[]) => listText(xs.map((x) => `el ${x}`));
/** «1 × 12, 2 × 6 y 3 × 4». */
const pairsText = (n: number) => listText(rectanglesOf(n).map(([a, b]) => `${a} × ${b}`));
const divisorsText = (n: number) => listText(divisorsOf(n));

export const relationText = (rel: Rel, x: number, y: number, yes = true) => `${x} ${yes ? 'es' : 'no es'} ${PHRASE[rel]} ${y}`;

export function questionOf(p: DivisibilityProblem): string {
	switch (p.type) {
		case 'relation':
			return `¿Es ${p.x} ${PHRASE[p.rel]} ${p.y}?`;
		case 'pick':
			return p.kind === 'prime' ? '¿Cuáles son números primos?' : `¿Cuáles son ${PLURAL[p.kind]} de ${p.n}?`;
		case 'count':
			return `¿Cuántos divisores tiene el ${p.n}?`;
		case 'prime':
			return `¿El ${p.n} es primo o compuesto?`;
	}
}

/** The options of a Sí/No or primo/compuesto question: always the same two. */
export const choicesOf = (p: DivisibilityProblem) => (p.type === 'prime' ? PRIME_OPTIONS : YES_NO);

/** True when the question is answered with a divisibility rule (2, 3, 5 or 10, numbers from 10). */
const usesRule = (
	p: DivisibilityProblem
): p is Extract<DivisibilityProblem, { type: 'relation' }> & {
	y: 2 | 3 | 5 | 10;
} => p.type === 'relation' && p.rel === 'divisible' && isRuleDivisor(p.y) && p.x >= 10;

/** «0, 2, 4, 6 u 8», «0 o 5», «0»: the last digits of RULE_DIGITS, joined with «o» («u» before 8). */
export const digitsOr = (d: 2 | 5 | 10) => {
	const xs = RULE_DIGITS[d];
	return xs.length < 2 ? String(xs[0]) : `${xs.slice(0, -1).join(', ')} ${xs[xs.length - 1] === 8 ? 'u' : 'o'} ${xs[xs.length - 1]}`;
};
/** «0, 2, 4, 6 ni 8», «0 ni 5», «0». */
const digitsNor = (d: 2 | 5 | 10) => {
	const xs = RULE_DIGITS[d];
	return xs.length < 2 ? String(xs[0]) : `${xs.slice(0, -1).join(', ')} ni ${xs[xs.length - 1]}`;
};

/** The rule for d, true for any number. */
export const ruleText = (d: 2 | 3 | 5 | 10) =>
	d === 3
		? 'Un número es divisible entre 3 si, al sumar todas sus cifras, sale un número de la tabla del 3.'
		: `Un número es divisible entre ${d} si su última cifra es ${digitsOr(d)}.`;

/** How to check «x : y», true whatever the answer. */
function methodHint(p: Extract<DivisibilityProblem, { type: 'relation' }>): string {
	const { rel, x, y } = p;
	if (usesRule(p)) return `${ruleText(p.y)} Míralo en el ${x}.`;
	if (rel === 'divisor') return `Un número es divisor de otro solo si la división da resto 0. Divide ${y} entre ${x} y mira el resto.`;
	if (x < y) return `Los múltiplos de ${y} son ${y} × 1, ${y} × 2, ${y} × 3… ¿Puede estar el ${x} entre ellos?`;
	return `Un número es ${PHRASE[rel]} otro solo si la división da resto 0. Divide ${x} entre ${y} y mira el resto.`;
}

const SWAP_HINT =
	'Cuidado con el orden. «12 es múltiplo de 3» quiere decir que 12 está en la tabla del 3: 12 = 4 × 3. Al revés, 3 es divisor de 12, y 12 es divisible entre 3. Lee otra vez la pregunta.';
const ONE_HINT = 'El 1 no es primo ni compuesto: solo tiene 1 divisor, él mismo.';
const EVEN_HINT = 'El 2 es el único número par que es primo: los demás pares se pueden dividir entre 2, así que tienen más de 2 divisores.';
const PRIME_DEF = 'Un número primo tiene solo 2 divisores: el 1 y él mismo. Un número compuesto tiene más.';

function pickHint(p: Extract<DivisibilityProblem, { type: 'pick' }>, mistake: DivisibilityMistake): string {
	const { n } = p;
	switch (mistake) {
		case 'divisibility:one-prime':
			return ONE_HINT;
		case 'divisibility:even-prime':
			return EVEN_HINT;
		case 'divisibility:swapped':
			return p.kind === 'multiple'
				? `Has elegido algún divisor de ${n}. Los múltiplos de ${n} están en la tabla del ${n}: ${n} × 2, ${n} × 3…`
				: `Has elegido algún múltiplo de ${n}. Los divisores de ${n} caben un número exacto de veces en ${n}, así que nunca son mayores que ${n}.`;
		case 'divisibility:rule3-last-digit':
			return 'Para el 3 no basta con mirar la última cifra. Suma todas las cifras de cada número: si sale un número de la tabla del 3, es múltiplo de 3.';
		case 'divisibility:missed':
			if (p.kind === 'divisor')
				return `Te falta algún divisor de ${n}. El 1 y el propio ${n} siempre son divisores de ${n}. Busca las parejas que multiplicadas dan ${n}.`;
			if (p.kind === 'multiple') return `Te falta algún múltiplo de ${n}. Divide cada número entre ${n}: si el resto es 0, es múltiplo de ${n}.`;
			return `Te falta algún número primo. ${PRIME_DEF}`;
	}
	if (p.kind === 'divisor') return `Algún número no es divisor de ${n}. Divide ${n} entre cada uno: es divisor si el resto es 0.`;
	if (p.kind === 'multiple') return `Algún número no es múltiplo de ${n}. Divide cada uno entre ${n}: es múltiplo si el resto es 0.`;
	return `Algún número no es primo. ${PRIME_DEF} Busca los divisores de cada uno.`;
}

/** Hints never refer to a picture, so they hold at every support level, and never give the answer. */
export function hintFor(p: DivisibilityProblem, mistake: DivisibilityMistake): string {
	switch (p.type) {
		case 'relation':
			if (mistake === 'divisibility:swapped') return `${SWAP_HINT} ${methodHint(p)}`;
			if (mistake === 'divisibility:rule3-last-digit')
				return `Para el 3 no basta con mirar la última cifra: suma todas las cifras de ${p.x}. Si sale un número de la tabla del 3, el número es divisible entre 3.`;
			return methodHint(p);
		case 'pick':
			return pickHint(p, mistake);
		case 'count':
			if (mistake === 'divisibility:missed') return `¿Has contado el 1 y el propio ${p.n}? Los dos son siempre divisores de ${p.n}.`;
			return `Busca las parejas de números que multiplicadas dan ${p.n}, empezando por 1 × ${p.n}. Cada número de cada pareja es un divisor: cuéntalos sin repetir.`;
		case 'prime':
			if (mistake === 'divisibility:even-prime') return EVEN_HINT;
			return `${PRIME_DEF} Prueba a dividir ${p.n} entre 2, 3, 4… ¿Alguna división da resto 0?`;
	}
}

const ruleVerdict = (yes: boolean, x: number, d: number) => `así que ${x} ${yes ? 'es' : 'no es'} divisible entre ${d}. ¡${yes ? 'Sí' : 'No'}!`;

function workedRelation(p: Extract<DivisibilityProblem, { type: 'relation' }>): string {
	const { rel, x, y } = p;
	const yes = holds(rel, x, y);
	const end = `¡${yes ? 'Sí' : 'No'}!`;
	if (usesRule(p)) {
		if (p.y === 3) {
			const s = digitSum(x);
			return `Suma sus cifras: ${digitsOf(x).join(' + ')} = ${s}. El ${s} ${s % 3 === 0 ? 'está' : 'no está'} en la tabla del 3, ${ruleVerdict(yes, x, 3)}`;
		}
		const ok = digitsOr(p.y);
		const notOk = digitsNor(p.y);
		return `La última cifra de ${x} es ${lastDigit(x)}. ${yes ? `Es ${ok}` : `No es ${notOk}`}, ${ruleVerdict(yes, x, p.y)}`;
	}
	// The division that decides it: the bigger number divided by the smaller.
	const [big, small] = rel === 'divisor' ? [y, x] : [x, y];
	if (small > big) {
		const back = holds(rel, y, x) ? ` Al revés sí: ${relationText(rel, y, x)}.` : '';
		const why = rel === 'divisor' ? `${x} es mayor que ${y}, así que no cabe en ${y}` : `${x} es más pequeño que ${y}, así que no está en la tabla del ${y}`;
		return `${why}: ${relationText(rel, x, y, false)}.${back} ${end}`;
	}
	const q = Math.floor(big / small);
	const r = big % small;
	return `${big} : ${small} = ${q}, resto ${r}. ${r === 0 ? 'El resto es 0' : 'El resto no es 0'}, así que ${relationText(rel, x, y, yes)}. ${end}`;
}

/** A composite as a product without 1: 15 = 5 × 3 (n × t, the smallest divisor as t). */
const productOf = (o: number) => {
	const d = divisorsOf(o)[1];
	return `${o} = ${o / d} × ${d}`;
};

function workedPick(p: Extract<DivisibilityProblem, { type: 'pick' }>): string {
	const right = answerOf(p) as number[];
	const end = `¡Son ${theList(right)}!`;
	if (p.kind === 'multiple') return `Están en la tabla del ${p.n}: ${listText(right.map((m) => `${m} = ${m / p.n} × ${p.n}`))}. Los demás no. ${end}`;
	if (p.kind === 'divisor') return `Las parejas que multiplicadas dan ${p.n} son ${pairsText(p.n)}. Cada número de cada pareja es un divisor. ${end}`;
	const one = p.options.includes(1) ? 'El 1 no es primo ni compuesto. ' : '';
	const composites = p.options.filter(isComposite);
	return `${one}Los compuestos tienen más divisores: ${listText(composites.map(productOf))}. Los primos solo tienen 2 divisores, el 1 y ellos mismos. ${end}`;
}

export function workedDivisibility(p: DivisibilityProblem): string {
	switch (p.type) {
		case 'relation':
			return workedRelation(p);
		case 'pick':
			return workedPick(p);
		case 'count': {
			const c = divisorsOf(p.n).length;
			return `Las parejas que multiplicadas dan ${p.n} son ${pairsText(p.n)}. Sus divisores son ${divisorsText(p.n)}. ¡Tiene ${c} divisores!`;
		}
		case 'prime':
			return answerOf(p) === PRIME
				? `El ${p.n} solo se puede escribir como 1 × ${p.n}: sus únicos divisores son 1 y ${p.n}. ¡Es primo!`
				: `${productOf(p.n)}, así que el ${p.n} tiene más de 2 divisores: ${divisorsText(p.n)}. ¡Es compuesto!`;
	}
}

const rectsText = (n: number) =>
	`Vamos a verlo con cuadrados. Con ${n} cuadrados se pueden hacer estos rectángulos: ${pairsText(n)}. Cada rectángulo da una pareja de divisores de ${n}.`;

/** The concrete Refuerzo: the table drawn as a row of multiples, the rectangles of squares, or the digits a rule looks at. */
export function refuerzoOf(p: DivisibilityProblem): DivisibilityStep {
	switch (p.type) {
		case 'relation': {
			if (usesRule(p))
				return {
					kind: 'explore',
					text: `Vamos a verlo con la regla. ${ruleText(p.y)}`,
					widget: { type: 'rule', n: p.x, d: p.y }
				};
			const small = Math.min(p.x, p.y);
			const big = Math.max(p.x, p.y);
			return {
				kind: 'explore',
				text: `Vamos a verlo con la tabla del ${small}: estos son los múltiplos de ${small}. Busca el ${big}.`,
				widget: {
					type: 'multiples',
					n: small,
					upto: small * 10,
					mark: big
				}
			};
		}
		case 'pick':
			if (p.kind === 'multiple') {
				const upto = Math.max(...p.options);
				return {
					kind: 'explore',
					text: `Vamos a verlo con la tabla del ${p.n}: estos son los múltiplos de ${p.n} hasta el ${upto}. Busca en ella cada número de la lista.`,
					widget: { type: 'multiples', n: p.n, upto }
				};
			}
			if (p.kind === 'divisor')
				return {
					kind: 'explore',
					text: rectsText(p.n),
					widget: { type: 'rects', n: p.n }
				};
			{
				const n = Math.max(...p.options.filter(isComposite));
				return {
					kind: 'explore',
					text: `${rectsText(n)} Un número primo solo hace un rectángulo: una fila.`,
					widget: { type: 'rects', n }
				};
			}
		case 'count':
		case 'prime':
			return {
				kind: 'explore',
				text: rectsText(p.n),
				widget: { type: 'rects', n: p.n }
			};
	}
}

/** The answer said in words, for tests: «Sí», «Primo», «6», «8, 12 y 28». */
export function answerLabel(p: DivisibilityProblem): string {
	const a = answerOf(p);
	if (Array.isArray(a)) return listText(a);
	if (p.type === 'count') return String(a);
	return choicesOf(p).find((o) => o.value === a)!.label;
}

/** Multiples, divisors, divisibility rules and primes (X13). */
export const divisibility: Activity<DivisibilityProblem, DivisibilityDemo, null, DivisibilityAnswer> = {
	id: 'divisibility',
	mistakes: DIVISIBILITY_MISTAKES,
	initialWork: () => null,
	key: (p) => {
		switch (p.type) {
			case 'relation':
				return `relation:${p.rel}:${p.x}:${p.y}`;
			case 'pick':
				return `pick:${p.kind}:${p.n}:${p.options.join(',')}`;
			case 'count':
			case 'prime':
				return `${p.type}:${p.n}`;
		}
	},
	isCorrect,
	diagnose: (p, { answer }) => diagnose(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as DivisibilityMistake),
	worked: workedDivisibility,
	refuerzo: refuerzoOf,
	checkInText: 'Piensa y responde.'
};
