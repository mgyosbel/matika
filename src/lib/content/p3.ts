import { inverse, type InverseDemo, type InverseStep } from '$lib/activities/inverse/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateCheckChoose, generateCheckVerify, generateFamilyFact, generateFamilyPick, generateMissing, type InverseProblem } from '$lib/math/inverse';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: InverseProblem): InverseStep => ({
	kind: 'practice',
	text,
	support,
	problem
});

const explore = (text: string, widget: InverseDemo): InverseStep => ({ kind: 'explore', text, widget });

const PICK_TEXT: Record<Support, string> = {
	guided: 'Mira el triángulo y elige la operación inversa de la familia.',
	independent: 'Elige la operación inversa de la misma familia.',
	paper: 'Cópiala en tu cuaderno y elige la operación de la misma familia.'
};

const FACT_TEXT: Record<Support, string> = {
	guided: 'Usa el triángulo de la familia para calcular.',
	independent: 'Piensa en la familia de operaciones y calcula.',
	paper: 'Copia la operación en tu cuaderno y calcúlala.'
};

const CHECK_CHOOSE_TEXT: Record<Support, string> = {
	guided: 'Mira el triángulo y elige la prueba.',
	independent: 'Elige la operación inversa que comprueba la cuenta.',
	paper: 'Cópiala en tu cuaderno y elige su prueba.'
};

const CHECK_VERIFY_TEXT: Record<Support, string> = {
	guided: 'Usa el triángulo y la operación inversa para comprobarlo.',
	independent: 'Usa la operación inversa para comprobar si está bien.',
	paper: 'Haz la prueba en tu cuaderno. ¿Está bien?'
};

const MISSING_TEXT: Record<Support, string> = {
	guided: 'Mira el triángulo y usa la operación inversa.',
	independent: 'Usa la operación inversa para hallar el número.',
	paper: 'Copia la cuenta en tu cuaderno y halla el número.'
};

/**
 * Unit P3 · Operaciones inversas: fact families (+/− and ×/:), checking subtraction and division
 * with their inverse operation, and finding a missing number using the inverse.
 */
export function unitP3(seed = Date.now()): Unit<InverseProblem, InverseDemo> {
	const pick = (s: number, support: Support, family: 'addsub' | 'muldiv', given: 'direct' | 'inverse', twoDigit = false) =>
		step(PICK_TEXT[support], support, generateFamilyPick(seed + s, family, given, twoDigit));

	const fact = (s: number, support: Support, family: 'addsub' | 'muldiv', op: '+' | '-' | '×' | ':', twoDigit = false) =>
		step(FACT_TEXT[support], support, generateFamilyFact(seed + s, family, op, twoDigit));

	const checkChoose = (s: number, support: Support, family: 'addsub' | 'muldiv', twoDigit = false) =>
		step(CHECK_CHOOSE_TEXT[support], support, generateCheckChoose(seed + s, family, twoDigit));

	const checkVerify = (s: number, support: Support, family: 'addsub' | 'muldiv', truth: boolean, twoDigit = false) =>
		step(CHECK_VERIFY_TEXT[support], support, generateCheckVerify(seed + s, family, truth, twoDigit));

	const miss = (
		s: number,
		support: Support,
		form: 'add-left' | 'add-right' | 'sub-left' | 'sub-right' | 'mul-left' | 'mul-right' | 'div-left' | 'div-right',
		twoDigit = false
	) => step(MISSING_TEXT[support], support, generateMissing(seed + s, form, twoDigit));

	return {
		id: 'p3',
		title: 'Operaciones inversas',
		lessons: [
			{
				id: 'p3-l1',
				title: 'Familias de suma y resta',
				steps: [
					explore('Sumar y restar son operaciones inversas: 8 + 5 = 13 y 13 − 5 = 8 usan las mismas barras.', {
						family: 'addsub',
						a: 8,
						b: 5,
						mode: 'bars'
					}),
					explore('Con números de dos cifras pasa igual: 38, 25 y 63 forman una familia de cuatro operaciones.', {
						family: 'addsub',
						a: 38,
						b: 25,
						mode: 'family'
					}),
					pick(1, 'guided', 'addsub', 'direct', false),
					fact(2, 'guided', 'addsub', '-', false),
					pick(3, 'independent', 'addsub', 'inverse', false),
					fact(4, 'independent', 'addsub', '-', true),
					pick(5, 'independent', 'addsub', 'direct', true),
					fact(6, 'independent', 'addsub', '+', true),
					pick(7, 'paper', 'addsub', 'inverse', true),
					fact(8, 'paper', 'addsub', '-', true)
				]
			},
			{
				id: 'p3-l2',
				title: 'Familias de multiplicar y dividir',
				steps: [
					explore('Multiplicar y dividir también son inversas: si 4 × 6 = 24, entonces 24 : 4 = 6 y 24 : 6 = 4.', {
						family: 'muldiv',
						a: 4,
						b: 6,
						mode: 'family'
					}),
					explore('Arriba va el producto (35) y abajo los factores (7 y 5). Con ellos haces cuatro operaciones.', {
						family: 'muldiv',
						a: 7,
						b: 5,
						mode: 'family'
					}),
					pick(11, 'guided', 'muldiv', 'direct'),
					fact(12, 'guided', 'muldiv', ':'),
					pick(13, 'independent', 'muldiv', 'inverse'),
					fact(14, 'independent', 'muldiv', ':'),
					pick(15, 'independent', 'muldiv', 'direct'),
					fact(16, 'independent', 'muldiv', '×'),
					pick(17, 'paper', 'muldiv', 'inverse'),
					fact(18, 'paper', 'muldiv', ':')
				]
			},
			{
				id: 'p3-l3',
				title: 'Comprobar el resultado',
				steps: [
					explore('Prueba de la resta: para comprobar 63 − 25 = 38, sumamos 38 + 25 = 63.', {
						family: 'addsub',
						a: 25,
						b: 38,
						mode: 'check'
					}),
					explore('Prueba de la división: para comprobar 24 : 4 = 6, multiplicamos 6 × 4 = 24.', {
						family: 'muldiv',
						a: 4,
						b: 6,
						mode: 'check'
					}),
					checkChoose(21, 'guided', 'addsub', true),
					checkVerify(22, 'guided', 'muldiv', true),
					checkVerify(23, 'independent', 'addsub', false, true),
					checkChoose(24, 'independent', 'muldiv'),
					checkVerify(25, 'independent', 'addsub', true, true),
					checkVerify(26, 'independent', 'muldiv', false),
					checkChoose(27, 'paper', 'addsub', true),
					checkChoose(28, 'paper', 'muldiv')
				]
			},
			{
				id: 'p3-l4',
				title: 'El número que falta',
				steps: [
					explore('En ? + 7 = 15, deshacemos la suma con una resta: 15 − 7 = 8.', {
						family: 'addsub',
						a: 7,
						b: 8,
						mode: 'missing',
						missing: { left: null, op: '+', right: 7, result: 15 }
					}),
					explore('En ? × 4 = 24, deshacemos la multiplicación con una división: 24 : 4 = 6.', {
						family: 'muldiv',
						a: 4,
						b: 6,
						mode: 'missing',
						missing: { left: null, op: '×', right: 4, result: 24 }
					}),
					miss(31, 'guided', 'add-left', false),
					miss(32, 'guided', 'mul-left'),
					miss(33, 'independent', 'sub-left', true),
					miss(34, 'independent', 'div-left'),
					miss(35, 'independent', 'add-right', true),
					miss(36, 'independent', 'mul-right'),
					miss(37, 'independent', 'div-right'),
					miss(38, 'paper', 'sub-right', true),
					miss(39, 'paper', 'mul-left')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => InverseProblem)[] = [
	(s) => generateFamilyPick(s, 'addsub', 'direct', true),
	(s) => generateFamilyPick(s, 'muldiv', 'inverse'),
	(s) => generateFamilyFact(s, 'addsub', '-', true),
	(s) => generateFamilyFact(s, 'muldiv', ':'),
	(s) => generateCheckChoose(s, 'addsub', true),
	(s) => generateCheckVerify(s, 'muldiv', s % 2 === 0),
	(s) => generateMissing(s, 'sub-left', true),
	(s) => generateMissing(s, 'mul-left')
];

/** Fresh problems for the P3 Unit Check-in (UI: Reto): 8 mixed problems without repeats. */
export function checkInP3(seed = Date.now()): InverseProblem[] {
	return checkInProblems(inverse, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const p3 = defineUnit({ activity: inverse, unit: unitP3, checkIn: checkInP3 });
