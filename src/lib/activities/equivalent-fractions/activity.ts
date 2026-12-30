import {
	answerOfEquivalent,
	diagnoseEquivalent,
	EQUIVALENT_FRACTIONS_MISTAKES,
	gcd,
	isCorrectEquivalent,
	simplify,
	type EquivalentFractionAnswer,
	type EquivalentFractionMistake,
	type EquivalentFractionProblem
} from '$lib/math/equivalent-fractions';
import { fractionWords, type FractionValue } from '$lib/math/fractions';
import type { Activity, Step, Support } from '$lib/engine/types';

/** Demo Widget for Explore Steps and Refuerzos. */
export type EquivalentFractionDemo = {
	kind: 'bars';
	items: FractionValue[];
	showEquals?: boolean;
	opLabel?: string;
	caption?: string;
};

export type EquivalentFractionStep = Step<EquivalentFractionProblem, EquivalentFractionDemo>;

const opSymbol = (op: 'mul' | 'div', factor: number) => (op === 'mul' ? `×${factor}` : `:${factor}`);
const opSpaced = (op: 'mul' | 'div', factor: number) => (op === 'mul' ? `× ${factor}` : `: ${factor}`);
const opVerb = (op: 'mul' | 'div', factor: number) => (op === 'mul' ? `multiplicar por ${factor}` : `dividir entre ${factor}`);

/** Question shown on both Practice Steps and Reto screens (never raw slashes). */
export function questionOf(p: EquivalentFractionProblem): string {
	switch (p.type) {
		case 'visual-pick':
			return '¿Qué fracción es equivalente?';
		case 'missing-term':
			return 'Completa la fracción equivalente.';
		case 'simplify':
			return 'Simplifica hasta la fracción irreducible.';
	}
}

/** Neutral sentence shown once the answer is revealed (never starts with "Bien:"). */
export function verdictOf(p: EquivalentFractionProblem): string {
	switch (p.type) {
		case 'visual-pick': {
			const right = p.options[p.right];
			return `${fractionWords(p.target.num, p.target.den)} es equivalente a ${fractionWords(right.num, right.den)}.`;
		}
		case 'missing-term':
			return `${fractionWords(p.base.num, p.base.den)} es equivalente a ${fractionWords(p.target.num, p.target.den)}.`;
		case 'simplify': {
			const irr = simplify(p.fraction);
			return `La fracción irreducible de ${fractionWords(p.fraction.num, p.fraction.den)} es ${fractionWords(irr.num, irr.den)}.`;
		}
	}
}

function hintFor(p: EquivalentFractionProblem, mistake: EquivalentFractionMistake, support: Support): string {
	const barsNote =
		support === 'guided' && p.type === 'visual-pick' ? ' Fíjate en el largo pintado de la barra.' : '';
	switch (mistake) {
		case 'equivalent-fractions:added-instead':
			return `No sumes ni restes el mismo número arriba y abajo: para que la fracción sea equivalente hay que multiplicar o dividir por el mismo número.${barsNote}`;
		case 'equivalent-fractions:only-one-term':
			return `Haz la misma operación en el numerador y en el denominador, no solo en uno de los dos.${barsNote}`;
		case 'equivalent-fractions:not-simplified':
			return 'Esa fracción es equivalente, pero todavía se puede dividir entre un divisor común de numerador y denominador.';
		case 'equivalent-fractions:unknown':
			if (p.type === 'visual-pick') {
				return `Dos fracciones son equivalentes cuando representan la misma parte de la unidad.${barsNote}`;
			}
			if (p.type === 'missing-term') {
				return `Mira qué le pasa al término que ya conoces: hay que ${opVerb(p.op, p.factor)} tanto arriba como abajo.`;
			}
			return 'Busca un divisor común del numerador y del denominador y divide los dos entre ese número.';
	}
}

export function workedEquivalent(p: EquivalentFractionProblem): string {
	switch (p.type) {
		case 'visual-pick': {
			const right = p.options[p.right];
			return `Al comparar las barras de la misma longitud, ${fractionWords(p.target.num, p.target.den)} y ${fractionWords(right.num, right.den)} ocupan exactamente la misma parte.`;
		}
		case 'missing-term': {
			const knownBase = p.missing === 'num' ? p.base.den : p.base.num;
			const knownTarget = p.missing === 'num' ? p.target.den : p.target.num;
			const unknownBase = p.missing === 'num' ? p.base.num : p.base.den;
			const unknownTarget = p.missing === 'num' ? p.target.num : p.target.den;
			return `Como ${knownBase} ${opSpaced(p.op, p.factor)} = ${knownTarget}, hacemos lo mismo con el otro término: ${unknownBase} ${opSpaced(p.op, p.factor)} = ${unknownTarget}.`;
		}
		case 'simplify': {
			const d = gcd(p.fraction.num, p.fraction.den);
			const irr = simplify(p.fraction);
			return `Dividimos numerador y denominador entre ${d}: ${p.fraction.num} : ${d} = ${irr.num} y ${p.fraction.den} : ${d} = ${irr.den}. La fracción irreducible es ${fractionWords(irr.num, irr.den)}.`;
		}
	}
}

function refuerzoFor(p: EquivalentFractionProblem): EquivalentFractionStep {
	switch (p.type) {
		case 'visual-pick': {
			const right = p.options[p.right];
			return {
				kind: 'explore',
				text: 'Mira las dos barras de la misma longitud: aunque tengan distinto número de trozos, ocupan lo mismo.',
				widget: {
					kind: 'bars',
					items: [p.target, right],
					showEquals: true,
					caption: `${fractionWords(p.target.num, p.target.den)} = ${fractionWords(right.num, right.den)}`
				}
			};
		}
		case 'missing-term':
			return {
				kind: 'explore',
				text: `Si hacemos ${opVerb(p.op, p.factor)} arriba y abajo, la parte pintada no cambia.`,
				widget: {
					kind: 'bars',
					items: [p.base, p.target],
					showEquals: true,
					opLabel: opSymbol(p.op, p.factor),
					caption: 'La misma cantidad, con otra división'
				}
			};
		case 'simplify': {
			const d = gcd(p.fraction.num, p.fraction.den);
			const irr = simplify(p.fraction);
			return {
				kind: 'explore',
				text: `Si dividimos numerador y denominador entre ${d}, conseguimos la fracción irreducible.`,
				widget: {
					kind: 'bars',
					items: [p.fraction, irr],
					showEquals: true,
					opLabel: `:${d}`,
					caption: 'Trozos más grandes, misma cantidad'
				}
			};
		}
	}
}

/**
 * Fracciones equivalentes (F5): recognising equivalent fractions on aligned Rough.js bars,
 * finding missing terms with `×k` / `:k` (Spain colon), and simplifying to fracción irreducible.
 */
export const equivalentFractionsActivity: Activity<EquivalentFractionProblem, EquivalentFractionDemo, null, EquivalentFractionAnswer> = {
	id: 'equivalent-fractions',
	mistakes: EQUIVALENT_FRACTIONS_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectEquivalent,
	diagnose: (p, { answer }) => diagnoseEquivalent(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as EquivalentFractionMistake, support),
	worked: workedEquivalent,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Observa las fracciones y responde.'
};

export { answerOfEquivalent, opSymbol };
