import type { Activity, Step } from '$lib/engine/types';
import {
	answerOfFractionOf,
	CONTEXTS,
	diagnoseFractionOf,
	divText,
	FRACTION_OF_MISTAKES,
	isCorrectFractionOf,
	type FractionContext,
	type FractionOfMistake,
	type FractionOfProblem,
	type WordFractionOfProblem
} from '$lib/math/fraction-of';
import { fractionWords, nounText } from '$lib/math/fractions';

export type BarDemoSpec = {
	num: number;
	den: number;
	total: number;
	context?: FractionContext;
	caption?: string;
	showSteps?: boolean;
};

/** Demo Widget for Explore Steps and Refuerzos. */
export type FractionOfDemo = { kind: 'bar'; bar: BarDemoSpec } | { kind: 'compare'; items: BarDemoSpec[]; caption?: string };

export type FractionOfStep = Step<FractionOfProblem, FractionOfDemo>;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Splits a word problem around its inline vertical fraction so no raw slash appears in the UI. */
export function storyParts(p: WordFractionOfProblem): { before: string; after: string } {
	switch (p.context) {
		case 'cromo':
			return {
				before: `En un álbum hay ${p.total} cromos. ${p.name} pega `,
				after: '. ¿Cuántos cromos pega?'
			};
		case 'canica':
			return {
				before: `${p.name} tiene ${p.total} canicas y guarda `,
				after: '. ¿Cuántas canicas guarda?'
			};
		case 'libro':
			return {
				before: `En una caja hay ${p.total} libros. Leen `,
				after: '. ¿Cuántos libros leen?'
			};
		case 'galleta':
			return {
				before: `Hay ${p.total} galletas. Se comen `,
				after: '. ¿Cuántas galletas se comen?'
			};
		case 'euro':
			return {
				before: `${p.name} tiene ${p.total} euros y gasta `,
				after: '. ¿Cuántos euros gasta?'
			};
	}
}

/** Plain Spanish text of a word problem (using spoken fraction words, never a slash). */
export function storyText(p: WordFractionOfProblem): string {
	const { before, after } = storyParts(p);
	return `${before}${fractionWords(p.num, p.den)}${after}`;
}

/** Clear question shown for every problem on Practice Steps and Reto screens. */
export function questionOf(p: FractionOfProblem): string {
	if (p.type === 'word') return storyText(p);
	return `¿Cuánto es ${fractionWords(p.num, p.den)} de ${p.total}?`;
}

/** Short guided tip that explains the steps without revealing any numeric answer. */
export function guideCaption(p: FractionOfProblem): string {
	if (p.num === 1) {
		return `Divide en ${p.den} partes iguales: ${divText(p.total, p.den)}.`;
	}
	return `Paso 1: ${divText(p.total, p.den)}. Paso 2: multiplica por ${p.num}.`;
}

/** Neutral verdict line shown after grading / reveal (never starts with «Bien:»). */
export function verdictOf(p: FractionOfProblem): string {
	const q = p.total / p.den;
	const ans = q * p.num;
	const suffix = p.type === 'word' ? ` (${nounText(ans, CONTEXTS[p.context])})` : '';
	if (p.num === 1) {
		return `${cap(fractionWords(1, p.den))} de ${p.total}: ${divText(p.total, p.den)} = ${q}${suffix}.`;
	}
	return `${divText(p.total, p.den)} = ${q}, y ${q} × ${p.num} = ${ans}${suffix}.`;
}

/** Hints true at every Support level and both directions, using Spain's colon and «entre». */
function hintFor(p: FractionOfProblem, mistake: FractionOfMistake): string {
	switch (mistake) {
		case 'fraction-of:forgot-multiply':
			return `Has hecho solo el primer paso: ${divText(p.total, p.den)} es una sola parte (${fractionWords(1, p.den)}). Como buscamos ${fractionWords(p.num, p.den)}, ahora multiplica ese resultado por ${p.num}.`;
		case 'fraction-of:used-numerator':
			return `¡Ojo! Has dividido entre el numerador (el número de arriba). Divide siempre entre el denominador (el número de abajo): ${divText(p.total, p.den)}.`;
		case 'fraction-of:multiplied-denominator':
			return `Para repartir ${p.total} en ${p.den} partes iguales hay que dividir entre el denominador (${divText(p.total, p.den)}), no multiplicar por ${p.den}.`;
		case 'fraction-of:off-by-one':
			if (p.num === 1) {
				return `Casi. Repasa la división con cuidado: ${divText(p.total, p.den)}. Piensa: ? × ${p.den} = ${p.total}.`;
			}
			return `Casi. Repasa los dos pasos con cuidado: primero ${divText(p.total, p.den)} y después multiplica por ${p.num}.`;
		case 'fraction-of:unknown':
			if (p.num === 1) {
				return `Divide ${p.total} entre el denominador (${p.den}): ${divText(p.total, p.den)}. Piensa: ? × ${p.den} = ${p.total}.`;
			}
			return `Primero divide ${p.total} entre el denominador (${divText(p.total, p.den)}) para hallar una parte. Luego multiplica por el numerador (${p.num}).`;
	}
}

export function workedFractionOf(p: FractionOfProblem): string {
	const q = p.total / p.den;
	const ans = q * p.num;
	if (p.num === 1) {
		const target = p.type === 'word' ? nounText(p.total, CONTEXTS[p.context]) : String(p.total);
		const end = p.type === 'word' ? ` Son ${nounText(q, CONTEXTS[p.context])}.` : '';
		return `Para hallar ${fractionWords(1, p.den)} de ${target}, dividimos entre ${p.den}: ${divText(p.total, p.den)} = ${q}.${end}`;
	}
	if (p.type === 'word') {
		const w = CONTEXTS[p.context];
		return `Paso 1: ${divText(p.total, p.den)} = ${q} (${nounText(q, w)} en cada parte). Paso 2: ${q} × ${p.num} = ${ans}. Son ${nounText(ans, w)}.`;
	}
	return `Paso 1: ${divText(p.total, p.den)} = ${q} (una parte). Paso 2: ${q} × ${p.num} = ${ans}.`;
}

/** Concrete Refuerzo Step showing the Rough.js bar model with all values filled in. */
function refuerzoFor(p: FractionOfProblem): FractionOfStep {
	const q = p.total / p.den;
	const ans = q * p.num;
	const context = p.type === 'word' ? p.context : undefined;
	const text =
		p.num === 1
			? `Repartimos ${p.total} en ${p.den} partes iguales: ${divText(p.total, p.den)} = ${q}. Tomamos 1 parte: ${q}.`
			: `Primero repartimos en ${p.den} partes iguales: ${divText(p.total, p.den)} = ${q}. Después tomamos ${p.num} partes: ${q} × ${p.num} = ${ans}.`;
	return {
		kind: 'explore',
		text,
		widget: {
			kind: 'bar',
			bar: {
				num: p.num,
				den: p.den,
				total: p.total,
				context,
				showSteps: true,
				caption: p.num === 1 ? `${divText(p.total, p.den)} = ${q}` : `${divText(p.total, p.den)} = ${q}  ·  ${q} × ${p.num} = ${ans}`
			}
		}
	};
}

/**
 * Fracción de una cantidad (F4): exact proper fractions of whole numbers (unit first,
 * then non-unit, then Spanish word problems) using Spain's colon `:` division notation.
 */
export const fractionOf: Activity<FractionOfProblem, FractionOfDemo, null> = {
	id: 'fraction-of',
	mistakes: FRACTION_OF_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectFractionOf,
	diagnose: (p, { answer }) => diagnoseFractionOf(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as FractionOfMistake),
	worked: workedFractionOf,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Calcula la fracción de la cantidad.'
};

export { answerOfFractionOf };
