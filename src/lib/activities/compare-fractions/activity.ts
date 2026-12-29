import { EQ, GT, LT, SIGN_WORDS, SIGNS, type Dir } from '$lib/math/compare';
import {
	answerOfCompareFraction,
	COMPARE_FRACTIONS_MISTAKES,
	compareFractions,
	diagnoseCompareFraction,
	isCorrectCompareFraction,
	sortedFractions,
	type CompareFractionMistake,
	type CompareFractionProblem
} from '$lib/math/compare-fractions';
import { fractionWords, type FractionValue } from '$lib/math/fractions';
import type { Activity, Step, Support } from '$lib/engine/types';

/** Demo Widget for Explore Steps and Refuerzos. */
export type CompareFractionDemo =
	| {
			kind: 'bars';
			items: FractionValue[];
			compareSign?: boolean;
			orderDir?: Dir;
			caption?: string;
	  }
	| {
			kind: 'rule';
			rule: 'same-den' | 'same-num' | 'signs' | 'whole';
			a: FractionValue;
			b: FractionValue;
			caption?: string;
	  };

export type CompareFractionStep = Step<CompareFractionProblem, CompareFractionDemo>;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Natural Spanish comparison phrase: «tres octavos es menor que cinco octavos». */
export function comparisonSentence(a: FractionValue, b: FractionValue, sign: number): string {
	const left = fractionWords(a.num, a.den);
	const right = fractionWords(b.num, b.den);
	const rel = sign === EQ ? 'igual a' : SIGN_WORDS[sign];
	return `${left} es ${rel} ${right}`;
}

/** Question shown on both Practice Steps and Reto screens (never using raw slashes). */
export function questionOf(p: CompareFractionProblem): string {
	switch (p.type) {
		case 'pick':
			return p.ask === 'bigger' ? '¿Qué fracción es mayor?' : '¿Qué fracción es menor?';
		case 'compare':
			return '¿Qué signo va en medio?';
		case 'order':
			return p.dir === 'up' ? 'Ordena de menor a mayor.' : 'Ordena de mayor a menor.';
	}
}

/** Short guided tip explaining how to compare without leaking the answer. */
export function guideCaption(p: CompareFractionProblem): string {
	if (p.type === 'compare' && p.rule === 'equal') {
		return 'Mira si las dos barras llegan igual de lejos.';
	}
	if (p.rule === 'same-den') {
		return 'Mismo denominador: las partes son iguales. Mira cuántas están pintadas.';
	}
	return 'Mismo numerador: cuantas menos partes, más grande es cada una.';
}

/** Neutral sentence shown once the answer is revealed (never starts with "Bien:"). */
export function verdictOf(p: CompareFractionProblem): string {
	switch (p.type) {
		case 'pick': {
			const idx = answerOfCompareFraction(p);
			const chosen = idx === 0 ? p.a : p.b;
			const word = p.ask === 'bigger' ? 'mayor' : 'menor';
			return `La ${word} es ${fractionWords(chosen.num, chosen.den)}.`;
		}
		case 'compare':
			return `${cap(comparisonSentence(p.a, p.b, compareFractions(p.a, p.b)))}.`;
		case 'order': {
			const sep = p.dir === 'up' ? ' < ' : ' > ';
			const list = sortedFractions(p.items, p.dir)
				.map((i) => fractionWords(p.items[i].num, p.items[i].den))
				.join(sep);
			const label = p.dir === 'up' ? 'De menor a mayor' : 'De mayor a menor';
			return `${label}: ${list}.`;
		}
	}
}

/** Hints true at every Support level (never referring to bars hidden on Independent/Paper). */
function hintFor(p: CompareFractionProblem, mistake: CompareFractionMistake, support: Support): string {
	const barsNote = support === 'guided' ? ' Fíjate en el largo pintado de cada barra.' : '';
	switch (mistake) {
		case 'compare-fractions:bigger-denominator-bigger':
			if (p.type === 'order') {
				const start =
					p.dir === 'up'
						? 'empieza por la más pequeña (la que tiene el denominador más grande)'
						: 'empieza por la más grande (la que tiene el denominador más pequeño)';
				return `Con el mismo numerador, un denominador mayor significa trozos MÁS pequeños. Ordena de ${p.dir === 'up' ? 'menor a mayor' : 'mayor a menor'}: ${start}.${barsNote}`;
			}
			return `¡Ojo! Si el numerador es igual, un denominador mayor significa que la unidad se parte en más trozos y cada trozo es MÁS pequeño.${barsNote}`;
		case 'compare-fractions:sign-reversed':
			return `La abertura del signo mira siempre hacia la fracción mayor (por ejemplo: cinco octavos ${SIGNS[GT]} tres octavos, y tres octavos ${SIGNS[LT]} cinco octavos).${barsNote}`;
		case 'compare-fractions:order-reversed':
			if (p.type === 'order') {
				return p.dir === 'up'
					? `Te pido de menor a mayor: empieza por la fracción más pequeña.${barsNote}`
					: `Te pido de mayor a menor: empieza por la fracción más grande.${barsNote}`;
			}
			return `Revisa el orden pedido.${barsNote}`;
		case 'compare-fractions:unknown':
			if (p.type === 'compare' && p.rule === 'equal') {
				return `Compara cuánto ocupa cada fracción de la unidad completa. Cuando numerador y denominador coinciden, llenan toda la unidad.${barsNote}`;
			}
			if (p.rule === 'same-den') {
				return `Cuando el denominador es igual, todas las partes miden lo mismo: es mayor la fracción con mayor numerador.${barsNote}`;
			}
			return `Cuando el numerador es igual, fíjate en el tamaño de cada parte: cuantas menos partes iguales, más grande es cada trozo.${barsNote}`;
	}
}

export function workedCompareFractions(p: CompareFractionProblem): string {
	switch (p.type) {
		case 'compare': {
			const sign = compareFractions(p.a, p.b);
			if (sign === EQ) {
				if (p.a.den === p.b.den) return `Son la misma fracción (${fractionWords(p.a.num, p.a.den)}), así que son iguales.`;
				return `Tanto ${fractionWords(p.a.num, p.a.den)} como ${fractionWords(p.b.num, p.b.den)} llenan la unidad completa, así que son iguales.`;
			}
			const why =
				p.rule === 'same-den'
					? `Tienen el mismo denominador (${p.a.den}), así que las partes miden lo mismo y es mayor la que tiene más partes pintadas.`
					: `Tienen el mismo numerador (${p.a.num}). Cuantas menos partes iguales tiene la unidad, más grande es cada parte.`;
			return `${why} ${cap(comparisonSentence(p.a, p.b, sign))}.`;
		}
		case 'pick': {
			const why =
				p.rule === 'same-den'
					? `Como tienen el mismo denominador (${p.a.den}), las partes son iguales y manda el numerador.`
					: `Como tienen el mismo numerador (${p.a.num}), manda el tamaño de cada parte: menos partes significa trozos más grandes.`;
			return `${why} ${verdictOf(p)}`;
		}
		case 'order': {
			const why =
				p.rule === 'same-den'
					? `Todas tienen el mismo denominador (${p.items[0].den}), así que las ordenamos por su numerador.`
					: `Todas tienen el mismo numerador (${p.items[0].num}), así que a mayor denominador, más pequeña es la fracción.`;
			return `${why} ${verdictOf(p)}`;
		}
	}
}

/** Concrete Refuerzo Step using aligned equal-length Rough.js bars for every problem type. */
function refuerzoFor(p: CompareFractionProblem): CompareFractionStep {
	if (p.type === 'order') {
		const why =
			p.rule === 'same-den'
				? 'Todas las barras miden lo mismo y tienen el mismo denominador: mira cuánto está pintado.'
				: 'Todas las barras miden lo mismo: cuantas más partes, más pequeño es cada trozo.';
		return {
			kind: 'explore',
			text: why,
			widget: { kind: 'bars', items: p.items, orderDir: p.dir, caption: p.dir === 'up' ? 'De menor a mayor' : 'De mayor a menor' }
		};
	}
	if (p.type === 'compare' && p.rule === 'equal') {
		return {
			kind: 'explore',
			text: 'Mira las dos barras de la misma longitud: las dos llegan exactamente hasta el mismo sitio.',
			widget: { kind: 'bars', items: [p.a, p.b], compareSign: true, caption: 'Ocupan exactamente lo mismo' }
		};
	}
	const rule = p.rule === 'same-den' ? 'same-den' : 'same-num';
	return {
		kind: 'explore',
		text:
			rule === 'same-den'
				? 'Con el mismo denominador, todas las partes son del mismo tamaño. Es mayor la que tiene más partes pintadas.'
				: 'Con el mismo numerador, mira el tamaño de cada trozo: cuantas menos partes hacemos, más grande es cada una.',
		widget: {
			kind: 'rule',
			rule,
			a: p.a,
			b: p.b,
			caption: cap(comparisonSentence(p.a, p.b, compareFractions(p.a, p.b)))
		}
	};
}

/**
 * Comparar fracciones (F3): comparing pairs with `<`, `=`, `>` and ordering 3 fractions
 * with same denominator or same numerator, using aligned equal-length Rough.js bars on
 * Explore & Guided Steps and mental comparison on Independent & Reto.
 */
export const compareFractionsActivity: Activity<CompareFractionProblem, CompareFractionDemo, null, number> = {
	id: 'compare-fractions',
	mistakes: COMPARE_FRACTIONS_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectCompareFraction,
	diagnose: (p, { answer }) => diagnoseCompareFraction(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as CompareFractionMistake, support),
	worked: workedCompareFractions,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Observa las fracciones y responde.'
};

export { answerOfCompareFraction, EQ, GT, LT, SIGNS, SIGN_WORDS };
