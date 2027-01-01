import { symmetry, type SymmetryDemo, type SymmetryStep } from '$lib/activities/symmetry/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateComplete,
	generateCount,
	generateDraw,
	generateFold,
	generatePick,
	generateSlide,
	maskOf,
	type FigShape,
	type SymmetryProblem
} from '$lib/math/symmetry';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: SymmetryProblem): SymmetryStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: SymmetryDemo): SymmetryStep => ({ kind: 'explore', text, widget });

const FOLD_TEXT: Record<Support, string> = {
	guided: 'Imagina que doblas el dibujo por la raya de puntos. ¿Cae una mitad justo encima de la otra?',
	independent: '¿Es la raya de puntos un eje de simetría?',
	paper: '¿Es la raya de puntos un eje de simetría?'
};
const fold = (seed: number, support: Support, figures: 'shape' | 'icon' | 'any' = 'any') => step(FOLD_TEXT[support], support, generateFold(seed, figures));

const COUNT_TEXT: Record<Support, string> = {
	guided: 'Prueba a doblarla de esquina a esquina y por la mitad de los lados. ¿Por cuántas rayas coinciden las mitades?',
	independent: '¿Cuántos ejes de simetría tiene esta figura?',
	paper: '¿Cuántos ejes de simetría tiene esta figura?'
};
const count = (seed: number, support: Support, shapes?: readonly FigShape[]) => step(COUNT_TEXT[support], support, generateCount(seed, shapes));

const COMPLETE_TEXT: Record<Support, string> = {
	guided: 'La raya es un espejo. Para cada cuadro pintado, cuenta cuántos cuadros hay hasta la raya y pinta su pareja a la misma distancia, al otro lado.',
	independent: 'Completa la figura para que la raya sea un eje de simetría.',
	paper: 'Completa la figura para que la raya sea un eje de simetría.'
};
const complete = (seed: number, support: Support) => step(COMPLETE_TEXT[support], support, generateComplete(seed));

const SLIDE_TEXT: Record<Support, string> = {
	guided: 'Elige un cuadro de la figura y cuenta los pasos con el dedo. Luego mueve igual todos los demás.',
	independent: 'Desliza la figura por el papel de cuadros.',
	paper: 'Desliza la figura por el papel de cuadros.'
};
const slide = (seed: number, support: Support) => step(SLIDE_TEXT[support], support, generateSlide(seed));

const PICK_TEXT: Record<Support, string> = {
	guided: 'Mira la figura de puntos y cada figura rayada. ¿Cuál queda mirando igual?',
	independent: 'Busca el dibujo en el que la figura solo se ha deslizado.',
	paper: 'Busca el dibujo en el que la figura solo se ha deslizado.'
};
const pickStep = (seed: number, support: Support) => step(PICK_TEXT[support], support, generatePick(seed));

const DRAW_TEXT = 'En tu cuaderno de cuadros, copia esta mitad y la raya. Dibuja la otra mitad para que la raya sea un eje de simetría.';

const HALF = maskOf([
	[1, 0],
	[2, 0],
	[2, 1],
	[1, 2],
	[2, 2]
]);
const L_SHAPE: [number, number][] = [
	[0, 1],
	[0, 2],
	[1, 2]
];

/** Unit G5 · Simetría y traslaciones. Lines of symmetry by folding, how many a shape has, completing a symmetric figure, and slides on squared paper. */
export function unitG5(seed = Date.now()): Unit<SymmetryProblem, SymmetryDemo> {
	return {
		id: 'g5',
		title: 'Simetría y traslaciones',
		lessons: [
			{
				id: 'g5-l1',
				title: '¿Es un eje de simetría?',
				steps: [
					explore('Si doblas esta mariposa por la raya, las dos mitades caen justo una encima de la otra. La raya es un eje de simetría.', {
						type: 'fold',
						figure: { kind: 'icon', id: 'mariposa' },
						axis: 90
					}),
					explore('La letra F no tiene eje por el medio: al doblarla, las mitades no coinciden.', {
						type: 'fold',
						figure: { kind: 'icon', id: 'letra-f' },
						axis: 90
					}),
					explore('Cuidado con el rectángulo: si lo doblas por la diagonal, las mitades no coinciden. La diagonal no es un eje de simetría.', {
						type: 'fold',
						figure: { kind: 'shape', id: 'rectangulo' },
						axis: (Math.atan2(90, 160) * 180) / Math.PI
					}),
					fold(seed + 1, 'guided', 'icon'),
					fold(seed + 2, 'guided', 'shape'),
					fold(seed + 3, 'guided'),
					fold(seed + 4, 'independent'),
					fold(seed + 5, 'independent', 'shape'),
					fold(seed + 6, 'independent', 'icon'),
					fold(seed + 7, 'independent'),
					fold(seed + 8, 'independent', 'shape')
				]
			},
			{
				id: 'g5-l2',
				title: '¿Cuántos ejes tiene?',
				steps: [
					explore('El cuadrado se puede doblar de 4 maneras: tiene 4 ejes de simetría.', { type: 'axes', shape: 'cuadrado' }),
					explore('El rectángulo solo tiene 2: por la mitad, a lo largo y a lo ancho. Sus diagonales no son ejes.', { type: 'axes', shape: 'rectangulo' }),
					explore('El romboide no tiene ningún eje de simetría: lo dobles por donde lo dobles, las mitades no coinciden.', {
						type: 'axes',
						shape: 'paralelogramo'
					}),
					step(COUNT_TEXT.guided, 'guided', { type: 'count', shape: 'rectangulo' }),
					count(seed + 10, 'guided', ['cuadrado', 'equilatero', 'isosceles']),
					count(seed + 11, 'guided'),
					count(seed + 12, 'independent', ['rombo', 'paralelogramo']),
					count(seed + 13, 'independent', ['cuadrado', 'rectangulo']),
					count(seed + 14, 'independent', ['equilatero', 'isosceles']),
					count(seed + 15, 'independent')
				]
			},
			{
				id: 'g5-l3',
				title: 'Completa la figura simétrica',
				steps: [
					explore('La raya es como un espejo. Cada cuadro pintado tiene su pareja al otro lado, a la misma distancia de la raya.', {
						type: 'mirror',
						half: HALF
					}),
					explore('Ojo: no se copia tal cual. Lo que está pegado a la raya queda pegado a la raya también al otro lado.'),
					complete(seed + 20, 'guided'),
					complete(seed + 21, 'guided'),
					complete(seed + 22, 'independent'),
					complete(seed + 23, 'independent'),
					complete(seed + 24, 'independent'),
					step(DRAW_TEXT, 'paper', generateDraw(seed + 25))
				]
			},
			{
				id: 'g5-l4',
				title: 'Deslizar figuras',
				steps: [
					explore('Deslizar una figura es moverla sin girarla ni darle la vuelta. Esta se mueve 3 cuadros a la derecha y 1 hacia arriba.', {
						type: 'slide',
						cells: L_SHAPE,
						dx: 3,
						dy: 1
					}),
					explore('Cada cuadro se mueve lo mismo, así que la figura queda igual: solo cambia de sitio.'),
					slide(seed + 30, 'guided'),
					pickStep(seed + 31, 'guided'),
					slide(seed + 32, 'guided'),
					slide(seed + 33, 'independent'),
					pickStep(seed + 34, 'independent'),
					slide(seed + 35, 'independent'),
					slide(seed + 36, 'independent')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => SymmetryProblem)[] = [
	(s) => generateFold(s, 'shape'),
	(s) => generateCount(s),
	(s) => generateComplete(s),
	(s) => generateSlide(s),
	(s) => generateFold(s, 'icon'),
	(s) => generatePick(s),
	(s) => generateCount(s),
	(s) => generateComplete(s)
];

/** Fresh problems for the G5 Unit Check-in (UI: Reto): a mix of every on-screen problem type. */
export function checkInG5(seed = Date.now()): SymmetryProblem[] {
	return checkInProblems(symmetry, (s) => MIX[(((s - seed) % MIX.length) + MIX.length) % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const g5 = defineUnit({ activity: symmetry, unit: unitG5, checkIn: checkInG5 });
