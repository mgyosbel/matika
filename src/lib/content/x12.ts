import {
	generateOne,
	generateTwoProblem,
	muldiv,
	OP_TEXT,
	SOLVE_TEXT,
	STEPS_TEXT,
	WHOLE_TEXT,
	type MulDivDemo,
	type MulDivProblem,
	type MulDivStep
} from '$lib/activities/muldiv/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { MULDIV_TYPES, TWO_TYPES, type MulDivType, type TwoType } from '$lib/math/muldiv';
import { pick, rng } from '$lib/math/random';
import { defineUnit } from './unit';

const explore = (text: string, widget?: MulDivDemo): MulDivStep => ({ kind: 'explore', text, widget });

/**
 * Unit X12 · Problemas de multiplicar y dividir. Equal-groups bars for × and both meanings of : → «el doble»,
 * «el triple», «veces» and «la mitad» → choosing the operation from the bars → two-step problems.
 */
export function unitX12(seed = Date.now()): Unit<MulDivProblem, MulDivDemo> {
	const solve = (s: number, type: MulDivType, support: Support, times?: number): MulDivStep => ({
		kind: 'practice',
		text: SOLVE_TEXT[support],
		support,
		problem: generateOne(seed + s, 'solve', type, times)
	});
	const op = (s: number, type: MulDivType, support: Support): MulDivStep => ({
		kind: 'practice',
		text: OP_TEXT[support],
		support,
		problem: generateOne(seed + s, 'op', type)
	});
	const two = (s: number, task: 'steps' | 'whole', type: TwoType, support: Support): MulDivStep => ({
		kind: 'practice',
		text: (task === 'steps' ? STEPS_TEXT : WHOLE_TEXT)[support],
		support,
		problem: generateTwoProblem(seed + s, task, type)
	});
	const r = rng(seed);
	const any = () => pick(r, MULDIV_TYPES);

	return {
		id: 'x12',
		title: 'Problemas de multiplicar y dividir',
		lessons: [
			{
				id: 'x12-l1',
				title: 'Grupos iguales y reparto',
				steps: [
					explore(
						'Marta compra 5 sobres de 6 cromos. En las barras, cada sobre es un trozo de 6: hay 5 trozos iguales. El total es 5 veces 6: 5 × 6 = 30 cromos.',
						{ story: { type: 'groups', ctx: 0, a: 5, b: 6 }, reveal: true }
					),
					explore(
						'Un reparto: sabemos el total, 12, y entre cuántos se reparte, 3. Cada trozo es lo que recibe un amigo: 12 : 3 = 4, porque 3 amigos con 4 cada uno son 3 × 4 = 12.',
						{ story: { type: 'share', ctx: 0, a: 12, b: 3 }, reveal: true }
					),
					explore(
						'Un agrupamiento: sabemos el total, 12, y cuántos van en cada caja, 3. Buscamos cuántas cajas: 12 : 3 = 4, porque 4 cajas de 3 son 4 × 3 = 12.',
						{ story: { type: 'group', ctx: 0, a: 12, b: 3 }, reveal: true }
					),
					solve(1, 'groups', 'guided'),
					solve(2, 'share', 'guided'),
					solve(3, 'group', 'guided'),
					solve(4, 'groups', 'independent'),
					solve(5, 'group', 'independent'),
					solve(6, 'share', 'independent'),
					solve(7, 'groups', 'paper'),
					solve(8, 'share', 'paper')
				]
			},
			{
				id: 'x12-l2',
				title: 'El doble, el triple y la mitad',
				steps: [
					explore(
						'Luis tiene 4 cromos y Ana tiene el triple. El triple es 3 veces: la barra de Ana son 3 trozos como la de Luis. 3 × 4 = 12. ¡Cuidado! El triple de 4 no es 4 + 3.',
						{ story: { type: 'times', ctx: 0, a: 4, b: 3 }, reveal: true }
					),
					explore(
						'El doble es 2 veces, y el triple, 3 veces. Si Ana tiene 5 veces los cromos de Luis, su barra son 5 trozos como la de Luis.',
						{ story: { type: 'times', ctx: 0, a: 3, b: 5 } }
					),
					explore(
						'La mitad es partir en 2 trozos iguales. Si en el parque hay 14 palomas, en la plaza hay la mitad: 14 : 2 = 7, porque 2 × 7 = 14.',
						{ story: { type: 'half', ctx: 1, a: 14, b: 2 }, reveal: true }
					),
					solve(20, 'times', 'guided', 2),
					solve(21, 'times', 'guided', 3),
					solve(22, 'half', 'guided'),
					solve(23, 'times', 'independent', 4),
					solve(24, 'half', 'independent'),
					solve(25, 'times', 'independent', 3),
					solve(26, 'times', 'paper', 5),
					solve(27, 'half', 'paper')
				]
			},
			{
				id: 'x12-l3',
				title: '¿Qué operación?',
				steps: [
					explore(
						'Las barras ayudan a elegir la operación. Si hay trozos iguales y buscamos el total, multiplicamos. Si sabemos el total y buscamos lo que mide un trozo, o cuántos trozos caben, dividimos.'
					),
					op(40, 'groups', 'guided'),
					op(41, 'group', 'guided'),
					op(42, 'times', 'guided'),
					op(43, 'share', 'guided'),
					op(44, 'half', 'independent'),
					op(45, any(), 'independent'),
					solve(46, any(), 'independent'),
					solve(47, any(), 'independent'),
					op(48, any(), 'paper'),
					solve(49, any(), 'paper')
				]
			},
			{
				id: 'x12-l4',
				title: 'Problemas de dos pasos',
				steps: [
					explore(
						'Marta tenía 5 cromos y compra 3 sobres de 6. Hay dos pasos. Paso 1: ¿cuántos cromos compra? 3 × 6 = 18. Paso 2: los junta con los que tenía, 18 + 5 = 23.',
						{ two: { type: 'groups-join', a: 3, b: 6, c: 5 }, reveal: true }
					),
					explore(
						'Pablo tiene 10 canicas, le regalan 8 y las reparte entre 3 amigos. Paso 1: ¿cuántas tiene después del regalo? 10 + 8 = 18. Paso 2: el reparto, 18 : 3 = 6.',
						{ two: { type: 'join-share', a: 10, b: 8, c: 3 }, reveal: true }
					),
					two(60, 'steps', 'groups-separate', 'guided'),
					two(61, 'steps', 'join-share', 'guided'),
					two(62, 'steps', 'times-join', 'guided'),
					two(63, 'steps', 'separate-group', 'independent'),
					two(64, 'steps', 'groups-join', 'independent'),
					two(65, 'whole', 'join-share', 'independent'),
					two(66, 'whole', 'groups-separate', 'independent'),
					two(67, 'steps', 'separate-group', 'paper'),
					two(68, 'whole', 'times-join', 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => MulDivProblem)[] = [
	(s) => generateOne(s, 'solve', 'groups'),
	(s) => generateOne(s, 'solve', 'share'),
	(s) => generateTwoProblem(s, 'whole', TWO_TYPES[s % TWO_TYPES.length]),
	(s) => generateOne(s, 'solve', 'times'),
	(s) => generateOne(s, 'op', MULDIV_TYPES[s % MULDIV_TYPES.length]),
	(s) => generateOne(s, 'solve', 'group'),
	(s) => generateOne(s, 'solve', 'half'),
	(s) => generateTwoProblem(s, 'whole', TWO_TYPES[(s + 2) % TWO_TYPES.length])
];

/** Fresh problems for the X12 Unit Check-in (UI: Reto): every kind of story, one operation choice and two two-step stories. */
export function checkInX12(seed = Date.now()): MulDivProblem[] {
	return checkInProblems(muldiv, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const x12 = defineUnit({ activity: muldiv, unit: unitX12, checkIn: checkInX12 });
