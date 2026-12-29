import { decimals, type DecimalDemo } from '$lib/activities/decimals/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Unit } from '$lib/engine/types';
import { decimalPlaceWords, formatDecimal, type DecimalProblem } from '$lib/math/decimals';
import { defineUnit } from './unit';

const pWriteBar = (tenths: number, choices: number[], correct: number): DecimalProblem => ({
	type: 'write',
	repr: 'bar',
	value100: tenths * 10,
	choices,
	correct
});

const pWriteGrid = (hundredths: number, choices: number[], correct: number): DecimalProblem => ({
	type: 'write',
	repr: 'grid',
	value100: hundredths,
	forceTwoDecimals: true,
	choices,
	correct
});

const pFrac = (direction: 'frac-to-dec' | 'dec-to-frac', num: number, den: 10 | 100, vals: number[], correct: number): DecimalProblem => ({
	type: 'fraction',
	direction,
	num,
	den,
	choices: vals.map((v) => ({
		value100: v,
		label: formatDecimal(v, den === 100),
		num: direction === 'dec-to-frac' ? (den === 10 ? Math.round(v / 10) : v) : undefined,
		den: direction === 'dec-to-frac' ? den : undefined
	})),
	correct
});

const pReadToWords = (value100: number, vals: number[], correct: number, forceTwoDecimals = false): DecimalProblem => ({
	type: 'read',
	direction: 'to-words',
	value100,
	forceTwoDecimals,
	choices: vals.map((v) => ({ value100: v, label: decimalPlaceWords(v) })),
	correct
});

const pReadFromWords = (value100: number, vals: number[], correct: number, forceTwoDecimals = false): DecimalProblem => ({
	type: 'read',
	direction: 'from-words',
	value100,
	forceTwoDecimals,
	choices: vals.map((v) => ({ value100: v, label: formatDecimal(v, forceTwoDecimals) })),
	correct
});

const pPlace = (value100: number, ask: 'units' | 'tenths' | 'hundredths', choices: number[], correct: number): DecimalProblem => ({
	type: 'place',
	value100,
	ask,
	choices,
	correct
});

const pLine = (start: number, tenths: number): DecimalProblem => ({
	type: 'line',
	start,
	value100: start * 100 + tenths * 10
});

const CHECK_IN_POOL: DecimalProblem[] = [
	pWriteBar(3, [30, 3, 300], 0),
	pWriteBar(7, [7, 70, 700], 1),
	pWriteGrid(25, [25, 250, 205], 0),
	pWriteGrid(8, [80, 8, 800], 1),
	pFrac('frac-to-dec', 4, 10, [4, 40, 400], 1),
	pFrac('frac-to-dec', 35, 100, [35, 350, 305], 0),
	pReadToWords(125, [125, 1250, 105], 0, true),
	pReadFromWords(30, [3, 30, 300], 1),
	pPlace(247, 'tenths', [2, 4, 7], 1),
	pPlace(108, 'hundredths', [1, 0, 8], 2),
	pLine(0, 6),
	pLine(1, 3)
];

/** Unit F8: Décimas y centésimas (4 Lessons fading support). */
export function unitF8(_seed = 0): Unit<DecimalProblem, DecimalDemo> {
	return {
		id: 'f8',
		title: 'Décimas y centésimas',
		lessons: [
			{
				id: 'f8-l1',
				title: 'Las décimas',
				steps: [
					{
						kind: 'explore',
						text: 'Si dividimos una unidad en 10 partes iguales, cada parte es una décima. La escribimos con coma decimal: 0,1.',
						widget: { kind: 'bar', value100: 10, showFraction: true, caption: 'Una décima = 0,1' }
					},
					{
						kind: 'explore',
						text: 'Tres décimas son 3 partes de 10. Se escribe 0,3.',
						widget: { kind: 'bar', value100: 30, showFraction: true, caption: 'Tres décimas = 0,3' }
					},
					{
						kind: 'practice',
						text: 'Observa la barra y elige el decimal.',
						problem: pWriteBar(4, [40, 4, 400], 0),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Relaciona la fracción con su número decimal.',
						problem: pFrac('frac-to-dec', 7, 10, [7, 70, 700], 1),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Ahora sin ayuda: ¿qué decimal está pintado?',
						problem: pWriteBar(6, [6, 60, 600], 1),
						support: 'independent'
					}
				]
			},
			{
				id: 'f8-l2',
				title: 'Las centésimas',
				steps: [
					{
						kind: 'explore',
						text: 'Si dividimos una unidad en 100 cuadritos iguales, cada cuadrito es una centésima: 0,01.',
						widget: { kind: 'grid', value100: 1, showFraction: true, caption: 'Una centésima = 0,01' }
					},
					{
						kind: 'explore',
						text: '¡No confundas 0,3 (tres décimas) con 0,03 (tres centésimas)!',
						widget: { kind: 'compare-bar-grid', tenths: 3, hundredths: 3, caption: '0,3 es mucho mayor que 0,03' }
					},
					{
						kind: 'practice',
						text: 'Cuenta los cuadritos pintados.',
						problem: pWriteGrid(25, [25, 250, 205], 0),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: '¿Qué número decimal corresponde a esta fracción?',
						problem: pFrac('frac-to-dec', 7, 100, [70, 7, 700], 1),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Observa bien el lugar del cero.',
						problem: pWriteGrid(5, [50, 5, 500], 1),
						support: 'independent'
					}
				]
			},
			{
				id: 'f8-l3',
				title: 'Tabla U, d c y lectura',
				steps: [
					{
						kind: 'explore',
						text: 'La coma separa las unidades (U) de las décimas (d) y las centésimas (c).',
						widget: { kind: 'table', value100: 125, highlight: 'tenths', caption: '1,25 = una unidad y veinticinco centésimas' }
					},
					{
						kind: 'practice',
						text: 'Fíjate en la tabla de valor posicional.',
						problem: pPlace(125, 'tenths', [1, 2, 5], 1),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: '¿Qué cifra está en las centésimas?',
						problem: pPlace(208, 'hundredths', [2, 0, 8], 2),
						support: 'independent'
					},
					{
						kind: 'practice',
						text: 'Elige cómo se lee este número.',
						problem: pReadToWords(125, [125, 1250, 105], 0, true),
						support: 'independent'
					},
					{
						kind: 'practice',
						text: 'Elige el número escrito con coma.',
						problem: pReadFromWords(30, [3, 30, 300], 1),
						support: 'independent'
					}
				]
			},
			{
				id: 'f8-l4',
				title: 'La recta numérica',
				steps: [
					{
						kind: 'explore',
						text: 'Entre dos números seguidos (como 0 y 1) hay 10 décimas. Cada rayita avanza 0,1.',
						widget: { kind: 'line', start: 0, value100: 40, caption: '0,4 son 4 rayitas desde 0' }
					},
					{
						kind: 'practice',
						text: 'Toca la rayita correcta entre 0 y 1.',
						problem: pLine(0, 7),
						support: 'guided'
					},
					{
						kind: 'practice',
						text: 'Ahora entre 1 y 2.',
						problem: pLine(1, 4),
						support: 'independent'
					},
					{
						kind: 'practice',
						text: 'En tu cuaderno, dibuja una barra de 10 cuadritos y pinta 6 décimas. Luego elige el decimal.',
						problem: pWriteBar(6, [6, 60, 600], 1),
						support: 'paper'
					}
				]
			}
		]
	};
}

export const checkInF8 = (seed = 0): DecimalProblem[] =>
	checkInProblems(
		decimals,
		(s) => CHECK_IN_POOL[Math.abs(s) % CHECK_IN_POOL.length],
		seed,
		8
	);

export const f8 = defineUnit({ activity: decimals, unit: unitF8, checkIn: checkInF8 });
