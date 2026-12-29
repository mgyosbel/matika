import type { Activity, Step } from '$lib/engine/types';
import {
	answerOf,
	aPart,
	diagnoseEqualParts,
	divText,
	EQUAL_PARTS_MISTAKES,
	isCorrectEqualParts,
	NO,
	NOT_EQUAL,
	nounText,
	PART_ITEMS,
	partName,
	partPlural,
	thePart,
	YES,
	type EqualPartsMistake,
	type EqualPartsProblem,
	type PartCount,
	type PartItem,
	type ShapeSpec
} from '$lib/math/equal-parts';

export type ShapeDemoItem = {
	spec: ShapeSpec;
	caption: string;
	numberPieces?: boolean;
};

/** Demo Widget for Explore Steps and Refuerzos: partitioned shapes or grouped objects. */
export type EqualPartsDemo =
	{ kind: 'shapes'; items: ShapeDemoItem[]; caption?: string } | { kind: 'objects'; item: PartItem; total: number; part: PartCount; caption?: string };

export type EqualPartsStep = Step<EqualPartsProblem, EqualPartsDemo>;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const LETTERS = ['A', 'B', 'C'] as const;

export const choiceLetter = (index: number): string => LETTERS[index] ?? String(index + 1);

/** Clear question shown on both Practice Steps and Reto screens. */
export function questionOf(p: EqualPartsProblem): string {
	switch (p.type) {
		case 'equal':
			return p.trap === 'ask-equal' ? '¿Está partida en partes iguales?' : `¿La parte marcada es ${aPart(p.parts)}?`;
		case 'name':
			return '¿Qué parte está marcada?';
		case 'pick':
			return `¿Qué figura muestra ${aPart(p.part)}?`;
		case 'quantity':
			return `¿Cuánto es ${thePart(p.part)} de ${p.total} ${PART_ITEMS[p.item].many}?`;
	}
}

/** Label before the numeric box for `quantity` problems. */
export function entryText(p: EqualPartsProblem): string {
	if (p.type !== 'quantity') return '';
	if (p.linkDivision) return `${divText(p.total, p.part)} =`;
	return `${cap(thePart(p.part))} de ${p.total} =`;
}

/** Choice buttons for `equal` and `name` problems. */
export function optionLabels(p: EqualPartsProblem): { label: string; value: number }[] {
	if (p.type === 'equal') {
		return [
			{ label: 'Sí', value: YES },
			{ label: 'No', value: NO }
		];
	}
	if (p.type === 'name') {
		const base = [
			{ label: 'Mitad', value: 2 },
			{ label: 'Tercio', value: 3 },
			{ label: 'Cuarto', value: 4 }
		];
		return p.includeNotEqual ? [...base, { label: 'No son iguales', value: NOT_EQUAL }] : base;
	}
	return [];
}

/** Short guided tip that teaches how to look, never revealing the answer. */
export function guideCaption(p: EqualPartsProblem): string {
	switch (p.type) {
		case 'equal':
			return p.trap === 'ask-equal' ? 'Compara el tamaño de todos los trozos.' : `Comprueba si hay ${p.parts} trozos del mismo tamaño.`;
		case 'name':
			return p.includeNotEqual
				? 'Primero mira si son iguales. Luego cuenta los trozos: 2 mitad, 3 tercio, 4 cuarto.'
				: 'Cuenta los trozos iguales: 2 es mitad, 3 es tercio y 4 es cuarto.';
		case 'pick':
			return `Busca ${p.part} partes del mismo tamaño.`;
		case 'quantity':
			return `Reparte en ${p.part} grupos iguales: ${divText(p.total, p.part)}.`;
	}
}

/** Line shown when the answer is revealed after grading. */
export function verdictOf(p: EqualPartsProblem): string {
	switch (p.type) {
		case 'equal':
			if (p.equal) {
				return p.trap === 'ask-equal'
					? `Sí: las ${p.parts} partes son iguales.`
					: `Sí: son ${p.parts} partes iguales, así que la parte marcada es ${aPart(p.parts)}.`;
			}
			return p.trap === 'ask-equal'
				? 'No: las partes no tienen el mismo tamaño.'
				: `No: aunque hay ${p.parts} trozos, no son iguales. No es ${aPart(p.parts)}.`;
		case 'name':
			return p.equal ? `Es ${aPart(p.parts)}: hay ${p.parts} partes iguales.` : `No son iguales: los ${p.parts} trozos tienen distinto tamaño.`;
		case 'pick':
			return `Es la figura ${choiceLetter(p.correct)}: tiene ${p.part} partes iguales.`;
		case 'quantity': {
			const q = p.total / p.part;
			const w = PART_ITEMS[p.item];
			return `${cap(thePart(p.part))} de ${nounText(p.total, w)} es ${divText(p.total, p.part)} = ${q}.`;
		}
	}
}

/** Hints true at every Support level and both directions (too high and too low), never leaking the answer. */
function hintFor(p: EqualPartsProblem, mistake: EqualPartsMistake): string {
	switch (p.type) {
		case 'equal':
			if (p.trap === 'ask-equal') {
				return 'Para que sean partes iguales, todos los trozos deben tener el mismo tamaño. Compara unos con otros: si alguno es más grande o más pequeño, no son partes iguales.';
			}
			return `${cap(aPart(p.parts))} solo vale si la figura está partida en ${p.parts} partes iguales. Mira el número de trozos y comprueba si todos tienen el mismo tamaño.`;
		case 'name':
			if (mistake === 'equal-parts:unequal-parts') {
				return 'Primero mira si todos los trozos tienen el mismo tamaño. Si alguno es más grande o más pequeño, no es ni mitad, ni tercio, ni cuarto. Si todos son iguales, cuenta cuántos trozos hay.';
			}
			return 'Cuando todas las partes son iguales, el nombre depende de cuántas partes hay: 2 es mitad, 3 es tercio y 4 es cuarto. Cuenta todas las partes de la figura.';
		case 'pick':
			if (mistake === 'equal-parts:unequal-parts') {
				return `${cap(aPart(p.part))} necesita ${p.part} partes del mismo tamaño. Si los trozos son desiguales, no es ${aPart(p.part)}.`;
			}
			return `Fíjate en cuántas partes iguales tiene cada figura: 2 es mitad, 3 es tercio y 4 es cuarto. Buscamos ${aPart(p.part)}.`;
		case 'quantity':
			if (mistake === 'equal-parts:off-by-one') {
				const retry = p.showObjects ? 'Vuelve a contar con cuidado' : 'Revisa la división con cuidado';
				return `Casi. ${retry}: para hallar ${thePart(p.part)} de ${p.total}, haz ${p.part} grupos iguales (${divText(p.total, p.part)}).`;
			}
			return `Para hallar ${thePart(p.part)} de ${p.total}, reparte ${p.total} en ${p.part} partes iguales: ${divText(p.total, p.part)}. Piensa: ? × ${p.part} = ${p.total}.`;
	}
}

export function workedEqualParts(p: EqualPartsProblem): string {
	switch (p.type) {
		case 'equal':
			if (p.equal) {
				return `Si comparamos los ${p.parts} trozos, todos tienen el mismo tamaño. Son partes iguales: sí, la figura muestra ${partPlural(p.parts)}.`;
			}
			return `Aunque hay ${p.parts} trozos, unos son más grandes que otros. No son partes iguales, así que no son ${partPlural(p.parts)}.`;
		case 'name':
			if (p.equal) {
				return `Todos los trozos tienen el mismo tamaño y hay ${p.parts}: cada trozo es ${aPart(p.parts)} (${cap(partName(p.parts))}).`;
			}
			return `Los ${p.parts} trozos no tienen el mismo tamaño, así que no son partes iguales. No es ni mitad, ni tercio, ni cuarto.`;
		case 'pick':
			return `La figura ${choiceLetter(p.correct)} tiene ${p.part} partes del mismo tamaño: es ${aPart(p.part)}.`;
		case 'quantity': {
			const q = p.total / p.part;
			const w = PART_ITEMS[p.item];
			return `Para hallar ${thePart(p.part)} de ${p.total}, repartimos ${nounText(p.total, w)} en ${p.part} grupos iguales: ${divText(p.total, p.part)} = ${q}, porque ${q} × ${p.part} = ${p.total}.`;
		}
	}
}

/** Concrete Refuerzo Step for every problem type. */
function refuerzoFor(p: EqualPartsProblem): EqualPartsStep {
	if (p.type === 'quantity') {
		const q = p.total / p.part;
		const w = PART_ITEMS[p.item];
		return {
			kind: 'explore',
			text: `Aquí están ${nounText(p.total, w)} en ${p.part} grupos iguales. Cuenta lo que hay en 1 grupo marcado: son ${nounText(q, w)}. ${divText(p.total, p.part)} = ${q}.`,
			widget: {
				kind: 'objects',
				item: p.item,
				total: p.total,
				part: p.part,
				caption: `${cap(thePart(p.part))} de ${p.total}: ${divText(p.total, p.part)} = ${q}`
			}
		};
	}

	const shape = p.type === 'pick' ? p.choices[p.correct].shape : p.shape;
	const parts = p.type === 'pick' ? p.part : p.parts;
	return {
		kind: 'explore',
		text: `Mira la diferencia. Solo cuando las ${parts} partes tienen el mismo tamaño podemos llamarlas ${partPlural(parts)}. Si un trozo es más grande o más pequeño, no son partes iguales.`,
		widget: {
			kind: 'shapes',
			items: [
				{
					spec: { shape, parts, equal: true, variant: 0, shaded: 0 },
					caption: `Iguales: ${aPart(parts)}`,
					numberPieces: true
				},
				{
					spec: { shape, parts, equal: false, variant: 0, shaded: 0 },
					caption: `Desiguales: NO son ${partPlural(parts)}`
				}
			]
		}
	};
}

/**
 * Mitad, tercio y cuarto (F1): equal vs unequal parts on shapes, naming 2/3/4 equal parts,
 * and finding a mitad, tercio or cuarto of a small collection of objects using X5's colon division.
 */
export const equalParts: Activity<EqualPartsProblem, EqualPartsDemo, null> = {
	id: 'equal-parts',
	mistakes: EQUAL_PARTS_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectEqualParts,
	diagnose: (p, { answer }) => diagnoseEqualParts(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as EqualPartsMistake),
	worked: workedEqualParts,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Lee la pregunta y responde.'
};

export { answerOf, YES, NO, NOT_EQUAL };
