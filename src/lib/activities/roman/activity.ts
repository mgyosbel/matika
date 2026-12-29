import type { Activity, Step, Support } from '$lib/engine/types';
import {
	CONTEXT_LABEL,
	contextReading,
	diagnoseRoman,
	explainRomanParts,
	hasSubtractivePair,
	isCorrectRoman,
	REPEAT_VLD,
	ROMAN_MISTAKES,
	ROMAN_VALUE,
	subtractivePairsIn,
	toRoman,
	type RomanContext,
	type RomanMistake,
	type RomanProblem,
	type RomanSymbol
} from '$lib/math/roman';

/** Demo Widgets for N7 (Números romanos). */
export type RomanDemo =
	| { type: 'chart'; highlight?: RomanSymbol[] }
	| { type: 'repeat'; rule: 'three' | 'once' }
	| { type: 'breakdown'; numerals: number[] }
	| { type: 'plaques'; items: { context: RomanContext; n: number }[] };

export type RomanStep = Step<RomanProblem, RomanDemo>;

const LADDER = 'Orden de menor a mayor: I, V, X, L, C, D, M.';
const CHART_NOTE = 'Recuerda: I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000.';
const REPEAT_THREE = 'Las letras I, X, C y M solo se pueden repetir hasta 3 veces seguidas.';
const REPEAT_ONCE = 'Las letras V, L y D nunca se repiten.';
const SUB_RULE = 'Cuando una letra más pequeña va antes que una más grande, se resta.';
const ADD_RULE = 'Cuando una letra igual o más pequeña va después de otra igual o más grande, se suma.';
const SUB_PAIRS = 'Solo restan I delante de V o X (IV, IX), X delante de L o C (XL, XC) y C delante de D o M (CD, CM).';

/** The short question shown inside the Practice widget (and above on compact screens). */
export function askOf(p: RomanProblem): string {
	switch (p.type) {
		case 'symbol':
			return p.dir === 'toValue' ? `¿Cuánto vale la letra ${p.symbol}?` : `¿Qué letra vale ${ROMAN_VALUE[p.symbol]}?`;
		case 'read':
			return '¿Qué número es?';
		case 'write':
			return 'Escríbelo con números romanos.';
		case 'valid':
			return `¿Cómo se escribe ${p.n} siguiendo las reglas?`;
		case 'context':
			if (p.ask === 'read') return `¿Qué número de ${CONTEXT_LABEL[p.context]} es?`;
			if (p.ask === 'write') return `Escribe este ${CONTEXT_LABEL[p.context]} con números romanos.`;
			return '¿Cómo se lee?';
	}
}

/** Worked chunk string: «X (10) + IV (5 − 1 = 4) = 14». */
function partsFormula(n: number): string {
	const parts = explainRomanParts(n);
	const pieces = parts.map((part) => {
		if (part.kind === 'subtract') {
			const a = ROMAN_VALUE[part.roman[0] as RomanSymbol];
			const b = ROMAN_VALUE[part.roman[1] as RomanSymbol];
			return `${part.roman} (${b} − ${a} = ${part.value})`;
		}
		return `${part.roman} (${part.value})`;
	});
	return parts.length === 1 ? `${toRoman(n)} = ${n}` : `${pieces.join(' + ')} = ${n}`;
}

export function workedRoman(p: RomanProblem): string {
	switch (p.type) {
		case 'symbol':
			return `La letra ${p.symbol} vale ${ROMAN_VALUE[p.symbol]}. ${CHART_NOTE}`;
		case 'read':
			return `${partsFormula(p.n)}.`;
		case 'write':
			return `El ${p.n} se escribe ${toRoman(p.n)}: ${partsFormula(p.n)}.`;
		case 'valid':
			return `${p.n} se escribe ${toRoman(p.n)}. ${REPEAT_THREE} ${REPEAT_ONCE}`;
		case 'context': {
			const reading = contextReading(p.context, p.n);
			if (p.ask === 'say') return `${toRoman(p.n)} es ${p.n}: se lee «${reading}». ${partsFormula(p.n)}.`;
			if (p.ask === 'read') return `${toRoman(p.n)} vale ${p.n}: ${partsFormula(p.n)}.`;
			return `El ${CONTEXT_LABEL[p.context]} ${p.n} se escribe ${toRoman(p.n)}: ${partsFormula(p.n)}.`;
		}
	}
}

function joinEs(items: string[]): string {
	if (items.length <= 1) return items[0] ?? '';
	return `${items.slice(0, -1).join(', ')} y ${items.at(-1)}`;
}

function hintFor(p: RomanProblem, mistake: RomanMistake, support: Support): string {
	const chart = support === 'guided' ? ` ${CHART_NOTE}` : '';
	if (p.type === 'symbol') {
		return `Piensa en el orden de las siete letras. ${LADDER}`;
	}
	switch (mistake) {
		case 'roman:add-instead-of-subtract': {
			const pairs = subtractivePairsIn(toRoman(p.n));
			const which = pairs.length ? ` Fíjate en ${joinEs(pairs)}.` : '';
			return `${SUB_RULE}${which}${chart}`;
		}
		case 'roman:subtract-instead-of-add':
			return `${ADD_RULE} Mira el orden de las letras de izquierda a derecha.${chart}`;
		case 'roman:illegal-repeat':
			return `${REPEAT_THREE} ${REPEAT_ONCE}${chart}`;
		case 'roman:bad-order':
			if (hasSubtractivePair(toRoman(p.n))) {
				return `Para restar, la letra más pequeña va antes que la más grande. ${SUB_PAIRS}${chart}`;
			}
			return `Coloca las letras de mayor a menor valor. ${SUB_PAIRS}${chart}`;
		case 'roman:symbol-value':
			return support === 'guided' ? `Revisa el valor de cada letra. ${CHART_NOTE}` : `Revisa el valor de cada letra. ${LADDER}`;
		default:
			if (p.type === 'valid') return `${REPEAT_THREE} ${REPEAT_ONCE} ${SUB_RULE}`;
			if (p.type === 'write' || (p.type === 'context' && p.ask === 'write')) {
				if (hasSubtractivePair(toRoman(p.n))) {
					return `Separa el número en partes. Si una parte usa resta, la letra más pequeña va antes que la más grande.${chart}`;
				}
				return `Separa el número en partes y escribe cada parte de mayor a menor.${chart}`;
			}
			return `Lee las letras de izquierda a derecha: suma cuando van de mayor a menor y resta si una menor va delante de otra mayor.${chart}`;
	}
}

/** Números romanos (N7). Range I (1) to M (1000). Answers are strings (digits, Roman numerals, or Spanish reading). */
export const roman: Activity<RomanProblem, RomanDemo, null, string> = {
	id: 'roman',
	mistakes: ROMAN_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectRoman,
	diagnose: (p, { answer }) => diagnoseRoman(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as RomanMistake, support),
	worked: workedRoman,
	demoNeedsDone: () => false,
	refuerzo(p) {
		if (p.type === 'symbol') {
			return {
				kind: 'explore',
				text: `Mira la tabla de las siete letras romanas y su valor. ${CHART_NOTE}`,
				widget: { type: 'chart', highlight: [p.symbol] }
			};
		}
		if (p.type === 'valid') {
			return {
				kind: 'explore',
				text: `${REPEAT_THREE} ${REPEAT_ONCE}`,
				widget: { type: 'repeat', rule: REPEAT_VLD.test(p.wrong) ? 'once' : 'three' }
			};
		}
		if (p.type === 'context') {
			return {
				kind: 'explore',
				text: `Así se lee este ${CONTEXT_LABEL[p.context]}: «${contextReading(p.context, p.n)}».`,
				widget: { type: 'plaques', items: [{ context: p.context, n: p.n }] }
			};
		}
		return {
			kind: 'explore',
			text: `${partsFormula(p.n)}. ${hasSubtractivePair(toRoman(p.n)) ? SUB_RULE : ADD_RULE}`,
			widget: { type: 'breakdown', numerals: [p.n] }
		};
	},
	checkInText: 'Sigue las reglas de los números romanos y responde.'
};
