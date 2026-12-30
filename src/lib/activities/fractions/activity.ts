import type { Activity, Step } from '$lib/engine/types';
import {
	answerOfFraction,
	diagnoseFraction,
	equalPartsText,
	FRACTION_MISTAKES,
	fractionWords,
	isCorrectFraction,
	nounText,
	SET_ITEMS,
	shadedPartsText,
	type FractionAnswer,
	type FractionChoiceSpec,
	type FractionMistake,
	type FractionProblem,
	type FractionShape,
	type SetItem
} from '$lib/math/fractions';

export type FractionDemoItem = {
	shape: FractionShape;
	num: number;
	den: number;
	equal: boolean;
	caption: string;
	numberPieces?: boolean;
	showFraction?: boolean;
};

/** Demo Widget for Explore Steps and Refuerzos. */
export type FractionDemo =
	| { kind: 'anatomy'; shape: FractionShape; num: number; den: number; caption?: string }
	| { kind: 'shapes'; items: FractionDemoItem[]; caption?: string }
	| { kind: 'set'; item: SetItem; num: number; den: number; caption?: string }
	| { kind: 'table'; dens: number[]; caption?: string };

export type FractionStep = Step<FractionProblem, FractionDemo>;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const LETTERS = ['A', 'B', 'C'] as const;
export const choiceLetter = (index: number): string => LETTERS[index] ?? String(index + 1);

/** «1 manzana marcada», «3 manzanas marcadas», «1 huevo marcado», «2 huevos marcados». */
export function markedNoun(count: number, item: SetItem): string {
	const w = SET_ITEMS[item];
	const adj = w.fem ? (count === 1 ? 'marcada' : 'marcadas') : count === 1 ? 'marcado' : 'marcados';
	return `${nounText(count, w)} ${adj}`;
}

/** Question shown on both Practice Steps and Reto screens (never using raw slashes). */
export function questionOf(p: FractionProblem): string {
	switch (p.type) {
		case 'term':
			return `¿Cuál es el ${p.ask}?`;
		case 'read':
			return p.direction === 'to-words' ? '¿Cómo se lee esta fracción?' : `¿Qué fracción es «${fractionWords(p.num, p.den)}»?`;
		case 'write': {
			if (p.repr === 'set') {
				const w = SET_ITEMS[p.item ?? 'manzana'];
				return `¿Qué fracción de ${w.fem ? 'las' : 'los'} ${w.many} está marcada?`;
			}
			return '¿Qué fracción está pintada?';
		}
		case 'build':
			if (p.repr === 'set') {
				return p.showWords ? `Marca ${fractionWords(p.num, p.den)} del grupo.` : 'Marca esta fracción del grupo.';
			}
			return p.showWords ? `Pinta ${fractionWords(p.num, p.den)}.` : 'Pinta la fracción.';
		case 'pick':
			return p.showWords ? `¿Qué figura muestra ${fractionWords(p.num, p.den)}?` : '¿Qué figura muestra esta fracción?';
	}
}

/** Short guided tip explaining how to look without leaking the answer. */
export function guideCaption(p: FractionProblem): string {
	switch (p.type) {
		case 'term':
			return p.ask === 'numerador'
				? 'El numerador es el número de arriba (partes que tomamos).'
				: 'El denominador es el número de abajo (partes iguales en total).';
		case 'read':
			return 'Lee primero el número de arriba y luego el nombre de las partes de abajo.';
		case 'write':
			return p.repr === 'set' ? 'Arriba: partes marcadas. Abajo: todas las partes iguales.' : 'Arriba: partes pintadas. Abajo: todas las partes iguales.';
		case 'build':
			return `Hay ${equalPartsText(p.den)}. Toca las que dice el numerador.`;
		case 'pick':
			return `Busca ${equalPartsText(p.den)} y cuenta las pintadas.`;
	}
}

/** Line shown once the answer is revealed after grading. */
export function verdictOf(p: FractionProblem): string {
	switch (p.type) {
		case 'term': {
			const val = p.ask === 'numerador' ? p.num : p.den;
			return `El ${p.ask} es ${val} (${fractionWords(p.num, p.den)}).`;
		}
		case 'read':
			return `Se lee «${fractionWords(p.num, p.den)}».`;
		case 'write':
			return p.repr === 'set'
				? `Es «${fractionWords(p.num, p.den)}»: ${markedNoun(p.num, p.item ?? 'manzana')} de ${p.den}.`
				: `Es «${fractionWords(p.num, p.den)}»: ${shadedPartsText(p.num)} de ${equalPartsText(p.den)}.`;
		case 'build':
			return `Se representa así: ${shadedPartsText(p.num)} de ${equalPartsText(p.den)} («${fractionWords(p.num, p.den)}»).`;
		case 'pick':
			return `Es la figura ${choiceLetter(p.correct)}: ${shadedPartsText(p.num)} de ${equalPartsText(p.den)}.`;
	}
}

/** Hints true at every Support level and both directions, never leaking the answer. */
function hintFor(p: FractionProblem, mistake: FractionMistake): string {
	switch (mistake) {
		case 'fractions:swapped-terms':
			if (p.type === 'term') {
				return 'Has elegido el otro término. El numerador es el número de arriba (partes que tomamos); el denominador es el número de abajo (partes iguales en total).';
			}
			return 'Has cambiado el orden. El numerador (arriba) dice cuántas partes tomamos o pintamos; el denominador (abajo) dice cuántas partes iguales hay en total.';
		case 'fractions:counted-unshaded':
			if (p.type === 'read') {
				return 'El número de arriba es el numerador: indica las partes que tomamos, no las que faltan para completar la unidad.';
			}
			if (p.type === 'build') {
				return '¡Ojo! Marca el número de partes que indica el numerador (arriba), no las que quedan sin pintar.';
			}
			return '¡Ojo! Cuenta las partes pintadas o marcadas, no las que quedan sin pintar. El denominador es el total de partes iguales.';
		case 'fractions:wrong-denominator':
			if (p.type === 'read') {
				return 'Revisa el denominador (el número de abajo): es el que da nombre a las partes iguales (medios, tercios, cuartos, quintos…).';
			}
			return 'Revisa el denominador (el número de abajo): cuenta TODAS las partes iguales en que está dividida la figura o el grupo, tanto las pintadas como las que no.';
		case 'fractions:unequal-parts':
			return 'Una fracción solo vale si todas las partes tienen el mismo tamaño. Si algún trozo es más grande o más pequeño, no representa esa fracción.';
		case 'fractions:unknown':
			if (p.type === 'term') {
				return 'Recuerda: el numerador va arriba de la raya y el denominador va debajo.';
			}
			if (p.type === 'read') {
				return 'Primero lee el número de arriba (un, dos, tres…) y después el nombre de las partes iguales de abajo (medios, tercios, cuartos, quintos…).';
			}
			return 'Cuenta con cuidado las partes pintadas (arriba, numerador) y todas las partes iguales (abajo, denominador).';
	}
}

export function workedFractions(p: FractionProblem): string {
	switch (p.type) {
		case 'term': {
			return `En la fracción «${fractionWords(p.num, p.den)}», el numerador es ${p.num} (el número de arriba: partes que tomamos) y el denominador es ${p.den} (el número de abajo: partes iguales en total).`;
		}
		case 'read':
			return `La fracción «${fractionWords(p.num, p.den)}» tiene ${p.num} arriba y ${p.den} abajo: ${shadedPartsText(p.num)} de ${equalPartsText(p.den)}.`;
		case 'write': {
			if (p.repr === 'set') {
				const item = p.item ?? 'manzana';
				return `Hay ${markedNoun(p.num, item)} de ${nounText(p.den, SET_ITEMS[item])} en total: numerador ${p.num} y denominador ${p.den} («${fractionWords(p.num, p.den)}»).`;
			}
			const whole = p.num === p.den ? ' Como están todas pintadas, es la unidad completa.' : '';
			return `Hay ${shadedPartsText(p.num)} de ${equalPartsText(p.den)}: numerador ${p.num} (arriba) y denominador ${p.den} (abajo), «${fractionWords(p.num, p.den)}».${whole}`;
		}
		case 'build': {
			const whole = p.num === p.den ? ' Son todas: la unidad completa.' : '';
			return `Para representar «${fractionWords(p.num, p.den)}», contamos ${equalPartsText(p.den)} y marcamos ${p.num}.${whole}`;
		}
		case 'pick':
			return `La figura ${choiceLetter(p.correct)} tiene ${equalPartsText(p.den)} y ${shadedPartsText(p.num)}: es «${fractionWords(p.num, p.den)}».`;
	}
}

/** Concrete Refuerzo Step for every problem type. */
function refuerzoFor(p: FractionProblem): FractionStep {
	if (p.type === 'term') {
		return {
			kind: 'explore',
			text: `El numerador (${p.num}) va arriba y dice cuántas partes pintamos. El denominador (${p.den}) va abajo y dice cuántas partes iguales hay en total.`,
			widget: { kind: 'anatomy', shape: 'bar', num: p.num, den: p.den, caption: cap(fractionWords(p.num, p.den)) }
		};
	}
	if (p.type === 'read') {
		return {
			kind: 'explore',
			text: 'Cada denominador tiene su nombre: medios, tercios, cuartos, quintos, sextos, séptimos, octavos, novenos y décimos.',
			widget: { kind: 'table', dens: [2, 3, 4, 5, 6, 7, 8, 9, 10] }
		};
	}
	if (p.type === 'pick') {
		const rightShape = p.choices[p.correct]?.shape ?? 'bar';
		return {
			kind: 'explore',
			text: `Solo vale cuando las ${p.den} partes son del mismo tamaño. Si unos trozos son más grandes que otros, no es una fracción.`,
			widget: {
				kind: 'shapes',
				items: [
					{
						shape: rightShape,
						num: p.num,
						den: p.den,
						equal: true,
						caption: `Iguales: ${fractionWords(p.num, p.den)}`,
						numberPieces: true,
						showFraction: true
					},
					{
						shape: rightShape,
						num: p.num,
						den: p.den,
						equal: false,
						caption: 'Desiguales: NO vale'
					}
				]
			}
		};
	}
	if (p.repr === 'set') {
		const item = p.item ?? 'manzana';
		return {
			kind: 'explore',
			text: `Hay ${nounText(p.den, SET_ITEMS[item])} en total (denominador ${p.den}) y ${markedNoun(p.num, item)} (numerador ${p.num}).`,
			widget: { kind: 'set', item, num: p.num, den: p.den, caption: cap(fractionWords(p.num, p.den)) }
		};
	}
	return {
		kind: 'explore',
		text: `Mira el dibujo: el numerador (${p.num}) son las partes pintadas y el denominador (${p.den}) son todas las partes iguales.`,
		widget: {
			kind: 'anatomy',
			shape: p.repr,
			num: p.num,
			den: p.den,
			caption: cap(fractionWords(p.num, p.den))
		}
	};
}

/**
 * Fracciones (F2): reading, writing and representing proper fractions (denominators 2–10,
 * numerator 1 to denominator) on circles, rectangles, bars and sets.
 */
export const fractions: Activity<FractionProblem, FractionDemo, null, FractionAnswer> = {
	id: 'fractions',
	mistakes: FRACTION_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectFraction,
	diagnose: (p, { answer }) => diagnoseFraction(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as FractionMistake),
	worked: workedFractions,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Observa y responde.'
};

export { answerOfFraction, type FractionChoiceSpec };
