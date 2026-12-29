import { equalParts, type EqualPartsDemo, type EqualPartsStep } from '$lib/activities/equal-parts/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateEqual, generateName, generatePick, generateQuantity, type EqualPartsProblem, type PartCount, type PartShape } from '$lib/math/equal-parts';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: EqualPartsProblem): EqualPartsStep => ({
	kind: 'practice',
	text,
	support,
	problem
});
const explore = (text: string, widget?: EqualPartsDemo): EqualPartsStep => ({ kind: 'explore', text, widget });

const EQUAL_TEXT: Record<Support, string> = {
	guided: 'Compara los trozos.',
	independent: 'Observa la figura.',
	paper: 'Dibuja la figura en tu cuaderno y comprueba.'
};
const NAME_TEXT: Record<Support, string> = {
	guided: '¿Cómo se llama la parte marcada?',
	independent: 'Observa la figura.',
	paper: 'Dibuja una figura igual en tu cuaderno.'
};
const PICK_TEXT: Record<Support, string> = {
	guided: 'Busca partes iguales.',
	independent: 'Elige la figura correcta.',
	paper: 'Dibuja la figura correcta en tu cuaderno.'
};
const QTY_TEXT: Record<Support, string> = {
	guided: 'Cuenta un grupo igual.',
	independent: 'Calcula la parte.',
	paper: 'Reparte en tu cuaderno o divide.'
};

/** Unit F1 · Mitad, tercio y cuarto: equal parts vs unequal parts, naming 2/3/4 equal parts, and part of a collection linked to X5's colon division. */
export function unitF1(seed = Date.now()): Unit<EqualPartsProblem, EqualPartsDemo> {
	const eq = (s: number, support: Support, opts?: { equal?: boolean; parts?: PartCount; shape?: PartShape; trap?: 'ask-equal' | 'ask-name' }) =>
		step(EQUAL_TEXT[support], support, generateEqual(seed + s, opts));
	const name = (s: number, support: Support, opts?: { equal?: boolean; parts?: PartCount; shape?: PartShape; includeNotEqual?: boolean }) =>
		step(NAME_TEXT[support], support, generateName(seed + s, opts));
	const pick = (s: number, support: Support, opts?: { part?: PartCount; shape?: PartShape }) => step(PICK_TEXT[support], support, generatePick(seed + s, opts));
	const qty = (s: number, support: Support, opts?: { part?: PartCount; total?: number; showObjects?: boolean; linkDivision?: boolean }) =>
		step(QTY_TEXT[support], support, generateQuantity(seed + s, opts));

	return {
		id: 'f1',
		title: 'Mitad, tercio y cuarto',
		lessons: [
			{
				id: 'f1-l1',
				title: 'Partes iguales',
				steps: [
					explore('Partir en partes iguales es hacer trozos del mismo tamaño. Este círculo está partido en 2 partes iguales; el otro, no.', {
						kind: 'shapes',
						items: [
							{
								spec: { shape: 'circle', parts: 2, equal: true, variant: 0, shaded: 0 },
								caption: '2 partes iguales',
								numberPieces: true
							},
							{
								spec: { shape: 'circle', parts: 2, equal: false, variant: 0, shaded: 0 },
								caption: 'Partes desiguales'
							}
						]
					}),
					explore('¡Ojo! Tener 3 trozos no basta para que sean tercios. Solo son tercios si los 3 trozos tienen el mismo tamaño.', {
						kind: 'shapes',
						items: [
							{
								spec: { shape: 'square', parts: 3, equal: true, variant: 0, shaded: 0 },
								caption: 'Iguales: sí son tercios',
								numberPieces: true
							},
							{
								spec: { shape: 'square', parts: 3, equal: false, variant: 0, shaded: 0 },
								caption: 'Desiguales: NO son tercios'
							}
						]
					}),
					eq(1, 'guided', { equal: true, parts: 2, shape: 'circle', trap: 'ask-equal' }),
					eq(2, 'guided', { equal: false, parts: 3, shape: 'square', trap: 'ask-equal' }),
					eq(3, 'guided', { equal: false, parts: 4, shape: 'bar', trap: 'ask-name' }),
					eq(4, 'independent', { equal: true, parts: 3, shape: 'rectangle', trap: 'ask-equal' }),
					eq(5, 'independent', { equal: false, parts: 2, shape: 'circle', trap: 'ask-name' }),
					eq(6, 'independent', { equal: false, parts: 3, shape: 'bar', trap: 'ask-name' }),
					eq(7, 'independent', { equal: true, parts: 4, shape: 'square', trap: 'ask-name' }),
					eq(8, 'paper', { trap: 'ask-equal' })
				]
			},
			{
				id: 'f1-l2',
				title: 'Mitad, tercio y cuarto',
				steps: [
					explore('Cuando una figura está partida en partes iguales, cada parte tiene un nombre: 2 es una mitad, 3 es un tercio y 4 es un cuarto.', {
						kind: 'shapes',
						items: [
							{
								spec: { shape: 'circle', parts: 2, equal: true, variant: 0, shaded: 0 },
								caption: 'Una mitad (1\u00a0de\u00a02)',
								numberPieces: true
							},
							{
								spec: { shape: 'square', parts: 3, equal: true, variant: 0, shaded: 0 },
								caption: 'Un tercio (1\u00a0de\u00a03)',
								numberPieces: true
							},
							{
								spec: { shape: 'bar', parts: 4, equal: true, variant: 0, shaded: 0 },
								caption: 'Un cuarto (1\u00a0de\u00a04)',
								numberPieces: true
							}
						]
					}),
					explore('Estos nombres sirven para cualquier figura: círculo, cuadrado, rectángulo o barra. Pero siempre si los trozos son iguales.', {
						kind: 'shapes',
						items: [
							{
								spec: { shape: 'rectangle', parts: 4, equal: true, variant: 0, shaded: 0 },
								caption: 'Un cuarto (iguales)',
								numberPieces: true
							},
							{
								spec: { shape: 'rectangle', parts: 4, equal: false, variant: 0, shaded: 0 },
								caption: 'NO es un cuarto'
							}
						]
					}),
					name(11, 'guided', { equal: true, parts: 2, includeNotEqual: false }),
					name(12, 'guided', { equal: true, parts: 3, includeNotEqual: false }),
					pick(13, 'guided', { part: 4 }),
					name(14, 'independent', { equal: true, parts: 4, includeNotEqual: true }),
					name(15, 'independent', { equal: false, parts: 3, includeNotEqual: true }),
					pick(16, 'independent', { part: 3 }),
					name(17, 'independent', { includeNotEqual: true }),
					pick(18, 'independent', { part: 2 }),
					name(19, 'paper', { equal: true, includeNotEqual: true })
				]
			},
			{
				id: 'f1-l3',
				title: 'Partes de una cantidad',
				steps: [
					explore('También podemos hallar la mitad de una cantidad. La mitad de 8 manzanas es repartirlas en 2 grupos iguales: 8 : 2 = 4.', {
						kind: 'objects',
						item: 'manzana',
						total: 8,
						part: 2,
						caption: 'La mitad de 8: 8 : 2 = 4'
					}),
					explore('Un tercio es repartir en 3 grupos iguales. Un tercio de 12 galletas es 12 : 3 = 4.', {
						kind: 'objects',
						item: 'galleta',
						total: 12,
						part: 3,
						caption: 'Un tercio de 12: 12 : 3 = 4'
					}),
					explore('Un cuarto es repartir en 4 grupos iguales. Un cuarto de 20 pelotas es 20 : 4 = 5.', {
						kind: 'objects',
						item: 'pelota',
						total: 20,
						part: 4,
						caption: 'Un cuarto de 20: 20 : 4 = 5'
					}),
					qty(21, 'guided', { part: 2, showObjects: true, linkDivision: true }),
					qty(22, 'guided', { part: 3, showObjects: true, linkDivision: true }),
					qty(23, 'guided', { part: 4, showObjects: true, linkDivision: true }),
					qty(24, 'independent', { part: 2, showObjects: true, linkDivision: false }),
					qty(25, 'independent', { part: 3, showObjects: true, linkDivision: false }),
					qty(26, 'independent', { part: 4, showObjects: false, linkDivision: true }),
					qty(27, 'independent', { part: 2, showObjects: false, linkDivision: true }),
					qty(28, 'paper', { part: 3, showObjects: false, linkDivision: false }),
					qty(29, 'paper', { part: 4, showObjects: false, linkDivision: false })
				]
			},
			{
				id: 'f1-l4',
				title: 'Repaso y problemas',
				steps: [
					explore(
						'En una figura, mira primero si las partes son iguales y luego cuenta: 2 es mitad, 3 es tercio y 4 es cuarto. En una cantidad, divide entre 2, 3 o 4.'
					),
					eq(31, 'guided', { equal: false, parts: 3, trap: 'ask-name' }),
					pick(32, 'guided'),
					qty(33, 'guided', { showObjects: true, linkDivision: true }),
					name(34, 'independent', { includeNotEqual: true }),
					eq(35, 'independent', { trap: 'ask-name' }),
					qty(36, 'independent', { showObjects: true, linkDivision: false }),
					qty(37, 'independent', { showObjects: false, linkDivision: false }),
					pick(38, 'paper'),
					qty(39, 'paper', { showObjects: false, linkDivision: false })
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => EqualPartsProblem)[] = [
	(s) => generateEqual(s, { equal: false, trap: 'ask-equal' }),
	(s) => generateEqual(s, { trap: 'ask-name' }),
	(s) => generateName(s, { equal: true, includeNotEqual: true }),
	(s) => generateName(s, { equal: false, includeNotEqual: true }),
	(s) => generatePick(s),
	(s) => generateQuantity(s, { part: 2, showObjects: true, linkDivision: false }),
	(s) => generateQuantity(s, { part: 3, showObjects: true, linkDivision: false }),
	(s) => generateQuantity(s, { part: 4, showObjects: false, linkDivision: false })
];

/** Fresh problems for the F1 Unit Check-in (UI: Reto): equal vs unequal, naming, picking and mitad/tercio/cuarto of quantities. */
export function checkInF1(seed = Date.now()): EqualPartsProblem[] {
	return checkInProblems(equalParts, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const f1 = defineUnit({ activity: equalParts, unit: unitF1, checkIn: checkInF1 });
