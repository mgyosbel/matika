import { roman, type RomanDemo, type RomanStep } from '$lib/activities/roman/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateContext, generateRead, generateSymbol, generateValid, generateWrite, type RomanProblem } from '$lib/math/roman';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: RomanProblem): RomanStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: RomanDemo): RomanStep => ({ kind: 'explore', text, widget });

const READ_Q = '¿Qué número es?';
const WRITE_Q = 'Escríbelo con números romanos.';
const VALID_Q = '¿Qué número romano sigue las reglas?';

/** Unit N7 · Números romanos. Symbols I–M (1–1000), additive, repetition, subtractive rules, centuries and chapters. */
export function unitN7(seed = Date.now()): Unit<RomanProblem, RomanDemo> {
	return {
		id: 'n7',
		title: 'Números romanos',
		lessons: [
			{
				id: 'n7-l1',
				title: 'Las siete letras y sumar',
				steps: [
					explore('Los romanos usaban siete letras mayúsculas para escribir números. Mira cuánto vale cada una.', { type: 'chart' }),
					explore('Cuando una letra igual o más pequeña va detrás de otra igual o más grande, los valores se suman.', {
						type: 'breakdown',
						numerals: [6, 12, 160]
					}),
					step('¿Cuánto vale esta letra romana?', 'guided', { type: 'symbol', symbol: 'L', dir: 'toValue' }),
					step('¿Qué letra vale 500?', 'guided', { type: 'symbol', symbol: 'D', dir: 'toSymbol' }),
					step(`${READ_Q} Fíjate en la tabla de arriba y suma.`, 'guided', { type: 'read', n: 15 }),
					step('¿Cuánto vale esta letra romana?', 'independent', generateSymbol(seed + 1, 'toValue')),
					step(READ_Q, 'independent', { type: 'read', n: 60 }),
					step(READ_Q, 'independent', generateRead(seed + 2, 'additive')),
					step(WRITE_Q, 'independent', generateWrite(seed + 3, 'additive')),
					step('Copia el número en tu cuaderno y escríbelo con números romanos. Después escríbelo aquí.', 'paper', { type: 'write', n: 120 })
				]
			},
			{
				id: 'n7-l2',
				title: 'Repetir letras con reglas',
				steps: [
					explore('Las letras I, X, C y M se pueden repetir hasta 3 veces seguidas para sumar.', { type: 'repeat', rule: 'three' }),
					explore('Las letras V, L y D nunca se repiten. Cuando sumas dos, usas la letra siguiente.', { type: 'repeat', rule: 'once' }),
					step(VALID_Q, 'guided', { type: 'valid', n: 10, wrong: 'VV' }),
					step(VALID_Q, 'guided', { type: 'valid', n: 100, wrong: 'LL' }),
					step(`${READ_Q} Cuenta cuántas veces se repite cada letra.`, 'guided', { type: 'read', n: 30 }),
					step(VALID_Q, 'independent', { type: 'valid', n: 1000, wrong: 'DD' }),
					step(VALID_Q, 'independent', generateValid(seed + 10, 'repeat')),
					step(WRITE_Q, 'independent', { type: 'write', n: 3 }),
					step(WRITE_Q, 'independent', generateWrite(seed + 11, 'repeat')),
					step('Escribe este número en tu cuaderno con números romanos y comprueba la regla de repetición.', 'paper', { type: 'write', n: 300 })
				]
			},
			{
				id: 'n7-l3',
				title: 'Restar cuando va delante',
				steps: [
					explore('Si una letra más pequeña va delante de una más grande, se resta. Así nacen IV (4) y IX (9).', { type: 'breakdown', numerals: [4, 9] }),
					explore('Lo mismo pasa con X delante de L o C, y con C delante de D o M: XL (40), XC (90), CD (400) y CM (900).', {
						type: 'breakdown',
						numerals: [40, 90, 400, 900]
					}),
					step(`${READ_Q} Recuerda: la letra pequeña delante resta.`, 'guided', { type: 'read', n: 4 }),
					step(`${READ_Q} Fíjate en la pareja que resta.`, 'guided', { type: 'read', n: 40 }),
					step(VALID_Q, 'guided', { type: 'valid', n: 4, wrong: 'IIII' }),
					step(`${READ_Q} Recuerda: C delante de M resta.`, 'guided', { type: 'read', n: 900 }),
					step(READ_Q, 'independent', { type: 'read', n: 9 }),
					step(READ_Q, 'independent', { type: 'read', n: 90 }),
					step(READ_Q, 'independent', { type: 'read', n: 400 }),
					step(WRITE_Q, 'independent', generateWrite(seed + 20, 'subtractive')),
					step(READ_Q, 'independent', generateRead(seed + 21, 'subtractive')),
					step('Separa el número en partes en tu cuaderno y escríbelo con números romanos.', 'paper', { type: 'write', n: 49 })
				]
			},
			{
				id: 'n7-l4',
				title: 'Siglos y capítulos',
				steps: [
					explore('En español usamos números romanos para los siglos. Mira cómo se leen estos dos.', {
						type: 'plaques',
						items: [
							{ context: 'siglo', n: 15 },
							{ context: 'siglo', n: 21 }
						]
					}),
					explore('También los usamos para numerar los capítulos de los libros.', {
						type: 'plaques',
						items: [
							{ context: 'capitulo', n: 4 },
							{ context: 'capitulo', n: 9 }
						]
					}),
					step('¿Qué número de siglo está escrito en la placa?', 'guided', { type: 'context', context: 'siglo', n: 21, ask: 'read' }),
					step('Elige cómo se lee este capítulo.', 'guided', { type: 'context', context: 'capitulo', n: 9, ask: 'say' }),
					step('Escribe este capítulo con números romanos.', 'guided', { type: 'context', context: 'capitulo', n: 4, ask: 'write' }),
					step('¿Qué número de siglo es?', 'independent', { type: 'context', context: 'siglo', n: 15, ask: 'read' }),
					step('Elige cómo se lee este siglo.', 'independent', generateContext(seed + 30, 'siglo', 'say')),
					step('¿Qué número de capítulo es?', 'independent', generateContext(seed + 31, 'capitulo', 'read')),
					step('Escribe este siglo con números romanos.', 'independent', { type: 'context', context: 'siglo', n: 19, ask: 'write' }),
					step('Escribe este capítulo con números romanos.', 'independent', generateContext(seed + 32, 'capitulo', 'write')),
					step('Dibuja una placa en tu cuaderno y escribe el siglo con números romanos. Después escríbelo aquí.', 'paper', {
						type: 'context',
						context: 'siglo',
						n: 17,
						ask: 'write'
					})
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => RomanProblem)[] = [
	(s) => generateSymbol(s, s % 2 ? 'toValue' : 'toSymbol'),
	(s) => generateRead(s, 'additive'),
	(s) => generateRead(s, 'subtractive'),
	(s) => generateWrite(s, 'repeat'),
	(s) => generateWrite(s, 'subtractive'),
	(s) => generateValid(s),
	(s) => generateContext(s, 'siglo', s % 2 ? 'say' : 'read'),
	(s) => generateContext(s, 'capitulo', s % 2 ? 'write' : 'say')
];

/** Fresh problems for the N7 Unit Check-in (UI: Reto): symbols, rules, subtractive pairs, centuries and chapters. */
export function checkInN7(seed = Date.now()): RomanProblem[] {
	return checkInProblems(roman, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const n7 = defineUnit({ activity: roman, unit: unitN7, checkIn: checkInN7 });
