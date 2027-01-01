import { askOf, perimeterActivity, type PerimeterDemo, type PerimeterStep } from '$lib/activities/perimeter/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateEqual,
	generateGrid,
	generateMissing,
	generateRuler,
	generateWalk,
	generateWord,
	lShape,
	rect,
	type PerimeterProblem,
	type Story
} from '$lib/math/perimeter';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: PerimeterProblem): PerimeterStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: PerimeterDemo): PerimeterStep => ({ kind: 'explore', text, widget });

const PAPER = 'En tu cuaderno, dibuja la figura en papel de cuadritos, repasa el borde y cuenta sus lados de cuadrito. ¿Cuánto mide el perímetro?';

const help = (support: Support, guided: string, p: PerimeterProblem) => (support === 'guided' ? `${guided} ${askOf(p)}` : askOf(p));

function walk(seed: number, support: Support, l?: boolean): PerimeterStep {
	const p = generateWalk(seed, l);
	return step(help(support, 'Da la vuelta entera, como una hormiga, empezando en una esquina.', p), support, p);
}

function ruler(seed: number, support: Support): PerimeterStep {
	const p = generateRuler(seed);
	return step(help(support, 'Cada espacio de la regla es 1\u00a0cm. Los lados de enfrente miden lo mismo.', p), support, p);
}

function grid(seed: number, support: Support, l?: boolean): PerimeterStep {
	const p = generateGrid(seed, l);
	if (support === 'paper') return step(PAPER, support, p);
	return step(help(support, 'Cuenta los lados de cuadrito que hay en el borde, no los cuadritos.', p), support, p);
}

function equal(seed: number, support: Support): PerimeterStep {
	const p = generateEqual(seed);
	return step(help(support, 'Suma el mismo lado 4 veces.', p), support, p);
}

function missing(seed: number, support: Support, l?: boolean): PerimeterStep {
	const p = generateMissing(seed, l);
	return step(help(support, 'Suma los lados que conoces y quítaselo al perímetro.', p), support, p);
}

function word(seed: number, support: Support, story?: Story): PerimeterStep {
	const p = generateWord(seed, story);
	return step(help(support, 'Mira en qué unidad miden los lados.', p), support, p);
}

/** Unit G6 · Perímetro. All the way round, measuring and adding, squared paper, equal sides, a missing side and stories. */
export function unitG6(seed = Date.now()): Unit<PerimeterProblem, PerimeterDemo> {
	return {
		id: 'g6',
		title: 'Perímetro',
		lessons: [
			{
				id: 'g6-l1',
				title: 'Dar la vuelta',
				steps: [
					explore('Una hormiga da la vuelta entera a un huerto, por el borde. Lo que anda es el perímetro: la suma de todos los lados.', {
						panels: [{ pts: rect(6, 4), unit: 'm', show: 'sides' }]
					}),
					explore('Si la figura tiene más lados, se suman todos. Empieza en una esquina y suma cada lado una sola vez.', {
						panels: [{ pts: lShape(6, 4, 2, 2), unit: 'cm', show: 'sides' }]
					}),
					walk(seed + 1, 'guided', false),
					walk(seed + 2, 'guided', false),
					walk(seed + 3, 'guided', true),
					walk(seed + 4, 'independent', false),
					walk(seed + 5, 'independent', true),
					walk(seed + 6, 'independent'),
					walk(seed + 7, 'independent')
				]
			},
			{
				id: 'g6-l2',
				title: 'Medir y sumar',
				steps: [
					explore('Para saber cuánto mide un lado, se mide con la regla desde el 0. En un rectángulo, los lados de enfrente miden lo mismo.', {
						panels: [{ pts: rect(5, 3), unit: 'cm', show: 'sides' }]
					}),
					explore('En un cuadrado, los 4 lados miden lo mismo: se suma el mismo lado 4 veces.', {
						panels: [{ pts: rect(4, 4), unit: 'cm', show: 'sides' }]
					}),
					ruler(seed + 10, 'guided'),
					ruler(seed + 11, 'guided'),
					equal(seed + 12, 'guided'),
					ruler(seed + 13, 'independent'),
					equal(seed + 14, 'independent'),
					ruler(seed + 15, 'independent'),
					equal(seed + 16, 'independent')
				]
			},
			{
				id: 'g6-l3',
				title: 'En papel de cuadritos',
				steps: [
					explore(
						`En papel de cuadritos, cada lado de cuadrito mide 1\u00a0cm. El perímetro se cuenta por los lados de cuadrito del borde, no por los cuadritos de dentro.`,
						{
							panels: [
								{ pts: rect(4, 3), unit: 'cm', show: 'grid' },
								{ pts: rect(4, 3), unit: 'cm', show: 'cells' }
							]
						}
					),
					explore('En una figura con esquinas hacia dentro también se cuentan todos los lados de cuadrito del borde.', {
						panels: [{ pts: lShape(5, 4, 2, 2), unit: 'cm', show: 'grid' }]
					}),
					grid(seed + 20, 'guided', false),
					grid(seed + 21, 'guided', true),
					grid(seed + 22, 'independent', false),
					grid(seed + 23, 'independent', true),
					grid(seed + 24, 'independent'),
					grid(seed + 25, 'independent', true),
					grid(seed + 26, 'paper', true)
				]
			},
			{
				id: 'g6-l4',
				title: 'El lado que falta y problemas',
				steps: [
					explore('Si sabes el perímetro y todos los lados menos uno, resta: el lado que falta es lo que queda. Aquí, 4 + 6 + 4 = 14 y 20 − 14 = 6.', {
						panels: [{ pts: rect(6, 4), unit: 'cm', show: 'sides' }]
					}),
					explore(
						'Una valla alrededor de un huerto, un marco para un dibujo o una cinta por el borde de una tarjeta miden el perímetro. Si los lados miden en metros, el perímetro también.'
					),
					missing(seed + 30, 'guided', false),
					missing(seed + 31, 'guided', true),
					word(seed + 32, 'guided', 'valla'),
					missing(seed + 33, 'independent'),
					word(seed + 34, 'independent', 'marco'),
					missing(seed + 35, 'independent'),
					word(seed + 36, 'independent', 'cinta'),
					word(seed + 37, 'independent'),
					grid(seed + 38, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => PerimeterProblem)[] = [
	(s) => generateWalk(s, false),
	(s) => generateWalk(s, true),
	(s) => generateRuler(s),
	(s) => generateGrid(s, false),
	(s) => generateGrid(s, true),
	(s) => generateEqual(s),
	(s) => generateMissing(s),
	(s) => generateWord(s)
];

/** Fresh problems for the G6 Unit Check-in (UI: Reto): one of each kind. */
export function checkInG6(seed = Date.now()): PerimeterProblem[] {
	return checkInProblems(perimeterActivity, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const g6 = defineUnit({ activity: perimeterActivity, unit: unitG6, checkIn: checkInG6 });
