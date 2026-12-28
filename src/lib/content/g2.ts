import { shapes, type ShapeDemo, type ShapeStep } from '$lib/activities/shapes/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateCount,
	generateName,
	generateObject,
	generateOdd,
	SHAPES,
	type CountWhat,
	type ShapeKind,
	type ShapeProblem
} from '$lib/math/shapes';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: ShapeProblem): ShapeStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: ShapeDemo): ShapeStep => ({ kind: 'explore', text, widget });

const BASIC: ShapeKind[] = ['circulo', 'triangulo', 'cuadrado', 'rectangulo'];
const POLYGONS: ShapeKind[] = ['triangulo', 'cuadrado', 'rectangulo', 'rombo', 'pentagono', 'hexagono'];

const NAME_TEXT: Record<Support, string> = {
	guided: 'Mira los puntos: son sus vértices. ¿Qué figura es?',
	independent: '¿Cómo se llama esta figura?',
	paper: '¿Cómo se llama esta figura?'
};
const name = (seed: number, support: Support, kinds: ShapeKind[], tilt = false) =>
	step(NAME_TEXT[support], support, generateName(seed, kinds, { tilt }));

const COUNT_TEXT: Record<CountWhat, Record<Support, string>> = {
	lados: {
		guided: 'Toca cada lado para contarlo. ¿Cuántos lados tiene?',
		independent: '¿Cuántos lados tiene?',
		paper: 'Dibuja la figura en tu cuaderno y repasa sus lados con colores. ¿Cuántos lados tiene?'
	},
	vertices: {
		guided: 'Toca cada vértice (cada pico) para contarlo. ¿Cuántos vértices tiene?',
		independent: '¿Cuántos vértices tiene?',
		paper: 'Dibuja la figura en tu cuaderno y marca sus vértices con un punto. ¿Cuántos vértices tiene?'
	}
};
const count = (seed: number, support: Support, kinds: ShapeKind[], what: CountWhat) =>
	step(COUNT_TEXT[what][support], support, generateCount(seed, kinds, what));

const ODD_TEXT: Record<Support, string> = {
	guided: 'Tres figuras son iguales, aunque estén giradas o sean de otro tamaño. Cuenta sus lados. ¿Cuál es distinta?',
	independent: '¿Cuál es distinta?',
	paper: '¿Cuál es distinta?'
};
const odd = (seed: number, support: Support) => step(ODD_TEXT[support], support, generateOdd(seed));

const OBJECT_TEXT: Record<Support, string> = {
	guided: 'Repasa el borde con el dedo. ¿Qué forma tiene?',
	independent: '¿Qué forma tiene?',
	paper: '¿Qué forma tiene?'
};
const object = (seed: number, support: Support) => step(OBJECT_TEXT[support], support, generateObject(seed));

const level = (kind: ShapeKind, w = 0.9, h = 0.9) => ({ kind, w, h, rot: 0 });

/** Unit G2 · Figuras planas. Each Lesson goes from playing with shapes to naming them unaided. */
export function unitG2(seed = Date.now()): Unit<ShapeProblem, ShapeDemo> {
	return {
		id: 'g2',
		title: 'Figuras planas',
		lessons: [
			{
				id: 'g2-l1',
				title: 'Conocer las figuras',
				steps: [
					explore('Estas son figuras planas. Toca cada una para oír su nombre.', {
						type: 'meet',
						shapes: [level('circulo'), level('triangulo'), level('cuadrado'), level('rectangulo', 0.9, 0.5)]
					}),
					explore('¡Hay más! Tócalas para oír su nombre.', {
						type: 'meet',
						shapes: [level('ovalo', 0.55, 0.9), level('rombo', 0.55, 0.9), level('pentagono'), level('hexagono')]
					}),
					explore('Gira el cuadrado. Aunque esté de pico, sigue siendo un cuadrado.', { type: 'turn', shape: level('cuadrado') }),
					step(NAME_TEXT.guided, 'guided', { type: 'name', shape: level('triangulo'), options: ['triangulo', 'cuadrado', 'pentagono'] }),
					name(seed + 1, 'guided', BASIC),
					name(seed + 2, 'guided', ['cuadrado'], true),
					name(seed + 3, 'independent', BASIC),
					name(seed + 4, 'independent', ['rectangulo', 'ovalo']),
					name(seed + 5, 'independent', ['pentagono', 'hexagono']),
					name(seed + 6, 'independent', ['rombo']),
					name(seed + 7, 'independent', ['cuadrado'], true),
					name(seed + 8, 'independent', [...SHAPES])
				]
			},
			{
				id: 'g2-l2',
				title: 'Lados y vértices',
				steps: [
					explore('Los lados son las rayas rectas del borde. Toca cada lado del triángulo para contarlos.', {
						type: 'count',
						shape: level('triangulo'),
						what: 'lados'
					}),
					explore('Los vértices son los picos, donde se juntan dos lados. Toca cada vértice.', {
						type: 'count',
						shape: { kind: 'cuadrado', w: 0.8, h: 0.8, rot: 20 },
						what: 'vertices'
					}),
					count(seed + 10, 'guided', ['cuadrado', 'rectangulo'], 'lados'),
					count(seed + 11, 'guided', ['pentagono'], 'vertices'),
					count(seed + 12, 'guided', ['hexagono'], 'lados'),
					count(seed + 13, 'independent', POLYGONS, 'lados'),
					count(seed + 14, 'independent', POLYGONS, 'vertices'),
					count(seed + 15, 'independent', ['pentagono', 'hexagono'], 'lados'),
					count(seed + 16, 'independent', POLYGONS, 'vertices'),
					count(seed + 17, 'paper', ['hexagono'], 'lados'),
					count(seed + 18, 'paper', ['pentagono'], 'vertices')
				]
			},
			{
				id: 'g2-l3',
				title: '¿Cuál es distinta?',
				steps: [
					explore('El cuadrado tiene 4 lados iguales. Este rectángulo tiene dos lados largos y dos cortos, así que no es un cuadrado. Tócalos.', {
						type: 'meet',
						shapes: [level('cuadrado', 0.8, 0.8), level('rectangulo', 0.95, 0.5), { kind: 'cuadrado', w: 0.7, h: 0.7, rot: 45 }]
					}),
					explore('Una figura no cambia si la giramos o la hacemos más grande. Gira el cuadrado.', { type: 'turn', shape: level('cuadrado', 0.7, 0.7) }),
					odd(seed + 20, 'guided'),
					odd(seed + 21, 'guided'),
					odd(seed + 22, 'guided'),
					odd(seed + 23, 'independent'),
					odd(seed + 24, 'independent'),
					odd(seed + 25, 'independent'),
					odd(seed + 26, 'independent'),
					odd(seed + 27, 'independent')
				]
			},
			{
				id: 'g2-l4',
				title: 'Figuras a nuestro alrededor',
				steps: [
					explore('Las figuras están por todas partes. Mira esta pizza: es un círculo.', { type: 'object', object: 'pizza' }),
					explore('Y esta señal de tráfico, ¿la has visto en la calle? Es un triángulo.', { type: 'object', object: 'ceda' }),
					step(OBJECT_TEXT.guided, 'guided', { type: 'object', object: 'ventana', options: ['circulo', 'cuadrado', 'rectangulo'] }),
					object(seed + 30, 'guided'),
					object(seed + 31, 'guided'),
					object(seed + 32, 'independent'),
					object(seed + 33, 'independent'),
					object(seed + 34, 'independent'),
					object(seed + 35, 'independent'),
					object(seed + 36, 'independent'),
					count(seed + 37, 'paper', ['triangulo', 'cuadrado', 'rectangulo'], 'lados')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => ShapeProblem)[] = [
	(s) => generateName(s, [...SHAPES], { tilt: s % 3 === 0 }),
	(s) => generateCount(s, POLYGONS),
	(s) => generateOdd(s),
	(s) => generateObject(s)
];

/** Fresh problems for the G2 Unit Check-in (UI: Reto): a mix of every problem type. */
export function checkInG2(seed = Date.now()): ShapeProblem[] {
	return checkInProblems(shapes, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const g2 = defineUnit({ activity: shapes, unit: unitG2, checkIn: checkInG2 });
