import { areaActivity, askOf, type AreaDemo, type AreaStep } from '$lib/activities/area/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateGrid,
	generateHalfGrid,
	generateRectangle,
	generateSquare,
	generateTriangle,
	generateWord,
	lengthText,
	rect,
	rightTri,
	sayUnit,
	type AreaProblem,
	type AreaStory
} from '$lib/math/area';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: AreaProblem): AreaStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: AreaDemo): AreaStep => ({ kind: 'explore', text, widget });

const help = (support: Support, guided: string, p: AreaProblem) => (support === 'guided' ? `${guided} ${askOf(p)}` : askOf(p));

const PAPER_GRID =
	'En tu cuaderno, dibuja la figura en papel de cuadritos, cuenta los cuadritos enteros y junta cada pareja de medios cuadritos. ¿Cuánto mide el área?';

function grid(seed: number, support: Support, l?: boolean): AreaStep {
	const p = generateGrid(seed, l);
	if (support === 'paper') return step(PAPER_GRID, support, p);
	return step(help(support, 'Cuenta todos los cuadritos de dentro, fila por fila.', p), support, p);
}

function halfGrid(seed: number, support: Support): AreaStep {
	const p = generateHalfGrid(seed);
	if (support === 'paper') return step(PAPER_GRID, support, p);
	return step(help(support, 'Primero cuenta los cuadritos enteros y luego junta cada dos medios.', p), support, p);
}

function rectangle(seed: number, support: Support, large = false): AreaStep {
	const p = generateRectangle(seed, large);
	if (support === 'paper') {
		return step(
			`En tu cuaderno, dibuja el rectángulo de ${lengthText(p.base, p.unit)} por ${lengthText(p.height, p.unit)} y calcula su área en ${sayUnit(p.unit)}.`,
			support,
			p
		);
	}
	return step(help(support, 'Multiplica la base por la altura.', p), support, p);
}

function square(seed: number, support: Support): AreaStep {
	const p = generateSquare(seed);
	return step(help(support, 'Multiplica el lado por sí mismo: lado por lado.', p), support, p);
}

function triangle(seed: number, support: Support, style?: 'right' | 'iso'): AreaStep {
	const p = generateTriangle(seed, style);
	if (support === 'paper') {
		return step(
			`En tu cuaderno, dibuja el triángulo (${lengthText(p.base, p.unit)} de base y ${lengthText(p.height, p.unit)} de altura) y calcula su área en ${sayUnit(p.unit)}.`,
			support,
			p
		);
	}
	return step(help(support, 'Multiplica la base por la altura y divide entre 2.', p), support, p);
}

function word(seed: number, support: Support, story?: AreaStory): AreaStep {
	const p = generateWord(seed, story);
	return step(help(support, 'El problema habla de la superficie interior: multiplica los lados y elige la unidad correcta.', p), support, p);
}

/** Unit G11 · Área. Square grids (full and half squares), rectangle, square, triangle, and perimeter-vs-area stories. */
export function unitG11(seed = Date.now()): Unit<AreaProblem, AreaDemo> {
	return {
		id: 'g11',
		title: 'Área',
		lessons: [
			{
				id: 'g11-l1',
				title: 'Contar cuadritos',
				steps: [
					explore('El área mide la superficie de dentro, en cuadritos. No es lo mismo que el perímetro, que solo mide el borde de fuera.', {
						panels: [
							{ kind: 'area', pts: rect(4, 3), unit: 'cm' },
							{ kind: 'perimeter', pts: rect(4, 3), unit: 'cm' }
						]
					}),
					explore('Cuando una figura corta cuadritos por la diagonal, dos medios cuadritos juntos forman 1 cuadrito entero.', {
						panels: [{ kind: 'area', pts: rightTri(4, 4), unit: 'cm' }]
					}),
					grid(seed + 1, 'guided', false),
					grid(seed + 2, 'guided', true),
					halfGrid(seed + 3, 'guided'),
					grid(seed + 4, 'independent', false),
					grid(seed + 5, 'independent', true),
					halfGrid(seed + 6, 'independent'),
					halfGrid(seed + 7, 'independent'),
					grid(seed + 8, 'paper', true)
				]
			},
			{
				id: 'g11-l2',
				title: 'Rectángulos y cuadrados',
				steps: [
					explore(
						'En un rectángulo hay tantas filas como indica la altura y tantos cuadritos por fila como indica la base. Para calcular el área se multiplica base por altura.',
						{ panels: [{ kind: 'rect', base: 5, height: 3, unit: 'cm', showGrid: true }] }
					),
					explore('Un cuadrado tiene los 4 lados iguales: su área es lado por lado.', {
						panels: [{ kind: 'square', side: 3, unit: 'cm', showGrid: true }]
					}),
					rectangle(seed + 10, 'guided', false),
					rectangle(seed + 11, 'guided', false),
					square(seed + 12, 'guided'),
					rectangle(seed + 13, 'independent', false),
					square(seed + 14, 'independent'),
					rectangle(seed + 15, 'independent', true),
					square(seed + 16, 'independent'),
					rectangle(seed + 17, 'paper', true)
				]
			},
			{
				id: 'g11-l3',
				title: 'El área del triángulo',
				steps: [
					explore('Un triángulo rectángulo ocupa justo la mitad del rectángulo que lo envuelve. Su área es base por altura entre 2.', {
						panels: [{ kind: 'triangle', base: 6, height: 4, unit: 'cm', style: 'right' }]
					}),
					explore('En cualquier triángulo, la altura cae perpendicular sobre la base. También ocupa justo la mitad del rectángulo que lo envuelve.', {
						panels: [{ kind: 'triangle', base: 6, height: 4, unit: 'cm', style: 'iso' }]
					}),
					triangle(seed + 20, 'guided', 'right'),
					triangle(seed + 21, 'guided', 'right'),
					triangle(seed + 22, 'guided', 'iso'),
					triangle(seed + 23, 'independent', 'right'),
					triangle(seed + 24, 'independent', 'iso'),
					triangle(seed + 25, 'independent', 'iso'),
					triangle(seed + 26, 'independent'),
					triangle(seed + 27, 'paper', 'right')
				]
			},
			{
				id: 'g11-l4',
				title: 'Problemas: área y perímetro',
				steps: [
					explore(
						'Para poner una valla alrededor se mide el perímetro, en metros o centímetros. Para cubrir de césped o de alfombra todo el interior se mide el área, en metros cuadrados o centímetros cuadrados.',
						{
							panels: [
								{ kind: 'perimeter', pts: rect(5, 3), unit: 'm' },
								{ kind: 'area', pts: rect(5, 3), unit: 'm' }
							]
						}
					),
					explore(
						'Las superficies pequeñas, como una cartulina o una pegatina, se miden en centímetros cuadrados. Las grandes, como un jardín o una habitación, en metros cuadrados.'
					),
					word(seed + 30, 'guided', 'cesped'),
					word(seed + 31, 'guided', 'cartulina'),
					word(seed + 32, 'independent', 'alfombra'),
					word(seed + 33, 'independent', 'pegatina'),
					rectangle(seed + 34, 'independent', true),
					triangle(seed + 35, 'independent'),
					word(seed + 36, 'independent'),
					rectangle(seed + 37, 'paper', true)
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => AreaProblem)[] = [
	(s) => generateGrid(s, false),
	(s) => generateGrid(s, true),
	(s) => generateHalfGrid(s),
	(s) => generateRectangle(s, false),
	(s) => generateRectangle(s, true),
	(s) => generateSquare(s),
	(s) => generateTriangle(s),
	(s) => generateWord(s)
];

/** Fresh problems for the G11 Unit Check-in (UI: Reto): 8 mixed problems without repeats. */
export function checkInG11(seed = Date.now()): AreaProblem[] {
	return checkInProblems(areaActivity, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const g11 = defineUnit({ activity: areaActivity, unit: unitG11, checkIn: checkInG11 });
