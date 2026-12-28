import { minus, plus, to20, type To20Demo, type To20Problem, type To20Step } from '$lib/activities/to20/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateCountOn, generateDouble, generateMakeTen, generateStory, generateTeenSum } from '$lib/math/addition';
import { generateBack, generateCross, generateStory as generateTakeStory } from '$lib/math/subtraction10';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: To20Problem): To20Step => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: To20Demo): To20Step => ({ kind: 'explore', text, widget });

const SUM_TEXT: Record<Support, string> = {
	guided: 'Toca las canicas para contarlas, o empieza en el número más grande. ¿Cuánto es la suma?',
	independent: '¿Cuánto es?',
	paper: 'Copia la suma en tu cuaderno y resuélvela.'
};
const COUNT_ON_TEXT: Record<Support, string> = {
	guided: 'Empieza en el número más grande y cuenta los saltos. ¿A qué número llegas?',
	independent: 'Empieza en el más grande y cuenta hacia delante.',
	paper: 'Cuenta hacia delante desde el más grande. Escribe la suma en tu cuaderno.'
};
const MAKE_TEN_TEXT: Record<Support, string> = {
	guided: 'Mira los marcos: el número más grande completa la decena y lo que queda pasa al otro marco. ¿Cuánto es?',
	independent: 'Completa la decena y suma lo que queda. ¿Cuánto es?',
	paper: 'Copia la suma en tu cuaderno. Escribe cómo completas la decena y resuélvela.'
};
const DOUBLE_TEXT: Record<Support, string> = {
	guided: 'Mira las canicas. ¿Es un doble o casi un doble? ¿Cuánto es?',
	independent: 'Piensa en los dobles. ¿Cuánto es?',
	paper: 'Copia la suma en tu cuaderno y resuélvela pensando en los dobles.'
};
const CROSS_TEXT: Record<Support, string> = {
	guided: 'Las que tienen una cruz se quitan. Baja primero al 10 y luego quita lo que queda. ¿Cuánto es?',
	independent: 'Baja primero al 10 y luego quita lo que queda. ¿Cuánto es?',
	paper: 'Copia la resta en tu cuaderno. Escribe cómo bajas al 10 y resuélvela.'
};
const BACK_TEXT: Record<Support, string> = {
	guided: 'Empieza en el número marcado y mira los saltos hacia atrás. ¿A qué número llegas?',
	independent: 'Empieza en el primer número y cuenta hacia atrás.',
	paper: 'Cuenta hacia atrás. Escribe la resta en tu cuaderno.'
};
const FAMILY_TEXT: Record<Support, string> = {
	guided: 'Mira la suma de arriba: tiene los mismos tres números. ¿Cuánto es la resta?',
	independent: 'Mira la suma de arriba. ¿Cuánto es la resta?',
	paper: 'Copia la suma y la resta en tu cuaderno. ¿Cuánto es la resta?'
};
const ADD_STORY_TEXT: Record<Support, string> = {
	guided: 'Lee el problema. Mira el dibujo para ayudarte: cada bolita es una cosa del problema.',
	independent: 'Lee el problema y piensa: ¿sumamos o restamos?',
	paper: 'Escribe la cuenta del problema en tu cuaderno y resuélvela.'
};
const TAKE_STORY_TEXT: Record<Support, string> = {
	guided: 'Lee el problema. Mira el dibujo: cada bolita es una cosa, y las que tienen cruz se quitan.',
	independent: 'Lee el problema y piensa: ¿sumamos o restamos?',
	paper: 'Escribe la cuenta del problema en tu cuaderno y resuélvela.'
};

/** A fact family to 20 that crosses the ten: knowing (a − b) + b = a, find a − b. */
const crossFamily = (seed: number) => minus({ ...generateCross(seed), type: 'family' });

/** Unit S3 · Hasta 20, pasando la decena. Each Lesson goes concrete → pictorial → abstract. */
export function unitS3(seed = Date.now()): Unit<To20Problem, To20Demo> {
	const teen = (s: number, support: Support) => step(SUM_TEXT[support], support, plus(generateTeenSum(seed + s)));
	const countOn = (s: number, support: Support) => step(COUNT_ON_TEXT[support], support, plus(generateCountOn(seed + s, undefined, 20)));
	const makeTen = (s: number, support: Support) => step(MAKE_TEN_TEXT[support], support, plus(generateMakeTen(seed + s)));
	const double = (s: number, support: Support, near: boolean) =>
		step(DOUBLE_TEXT[support], support, plus(generateDouble(seed + s, near)));
	const cross = (s: number, support: Support) => step(CROSS_TEXT[support], support, minus(generateCross(seed + s)));
	const back = (s: number, support: Support) => step(BACK_TEXT[support], support, minus(generateBack(seed + s, 20)));
	const family = (s: number, support: Support) => step(FAMILY_TEXT[support], support, crossFamily(seed + s));
	const addStory = (s: number, support: Support) => step(ADD_STORY_TEXT[support], support, plus(generateStory(seed + s, 20)));
	const takeStory = (s: number, support: Support) =>
		step(TAKE_STORY_TEXT[support], support, minus(generateTakeStory(seed + s, 20)));

	return {
		id: 's3',
		title: 'Hasta 20, pasando la decena',
		lessons: [
			{
				id: 's3-l1',
				title: 'Hasta 20',
				steps: [
					explore('Un marco lleno son 10: una decena. 10 canicas y 3 más son 13. Toca cada una para contarlas.', {
						op: 'add',
						widget: { type: 'frame', a: 10, b: 3 }
					}),
					explore('En la recta hasta el 20 también contamos hacia delante. 12 + 3: empieza en el 12 y salta 3 veces.', {
						op: 'add',
						widget: { type: 'track', a: 12, b: 3 }
					}),
					step(SUM_TEXT.guided, 'guided', plus({ type: 'sum', a: 10, b: 4 })),
					teen(1, 'guided'),
					countOn(2, 'guided'),
					teen(3, 'independent'),
					countOn(4, 'independent'),
					teen(5, 'independent'),
					teen(6, 'independent'),
					teen(7, 'paper')
				]
			},
			{
				id: 's3-l2',
				title: 'Completar la decena',
				steps: [
					explore('Recuerda los amigos del 10: te ayudan a completar la decena. Toca «Otro amigo».', { op: 'add', widget: { type: 'bonds' } }),
					explore(
						'8 + 5: primero completamos la decena. Al 8 le faltan 2 para llegar a 10, y del 5 quedan 3. 10 + 3 = 13. Toca los botones.',
						{ op: 'add', widget: { type: 'make-ten', a: 8, b: 5 } }
					),
					step(MAKE_TEN_TEXT.guided, 'guided', plus({ type: 'make-ten', a: 9, b: 4 })),
					makeTen(10, 'guided'),
					makeTen(11, 'guided'),
					makeTen(12, 'independent'),
					makeTen(13, 'independent'),
					makeTen(14, 'independent'),
					makeTen(15, 'independent'),
					makeTen(16, 'paper'),
					makeTen(17, 'paper')
				]
			},
			{
				id: 's3-l3',
				title: 'Dobles y casi dobles',
				steps: [
					explore('6 + 6 es un doble: 12. Y 6 + 7 es casi un doble: uno más que 6 + 6, así que 13. Toca «Uno más».', {
						op: 'add',
						widget: { type: 'doubles', a: 6 }
					}),
					double(20, 'guided', false),
					double(21, 'guided', false),
					double(22, 'guided', true),
					double(23, 'independent', false),
					double(24, 'independent', true),
					double(25, 'independent', true),
					double(26, 'independent', false),
					double(27, 'paper', true),
					double(28, 'paper', true)
				]
			},
			{
				id: 's3-l4',
				title: 'Restar pasando por el 10',
				steps: [
					explore(
						'13 − 5: primero bajamos al 10. 13 − 3 = 10, y del 5 quedan 2 por quitar. 10 − 2 = 8. Toca los botones.',
						{ op: 'sub', widget: { type: 'cross', a: 13, b: 5 } }
					),
					explore('También puedes contar hacia atrás en la recta. 15 − 3: empieza en el 15, que no se cuenta, y salta 3 veces.', {
						op: 'sub',
						widget: { type: 'back', a: 15, b: 3 }
					}),
					back(30, 'guided'),
					step(CROSS_TEXT.guided, 'guided', minus({ type: 'cross', a: 12, b: 4 })),
					cross(31, 'guided'),
					cross(32, 'independent'),
					back(33, 'independent'),
					cross(34, 'independent'),
					cross(35, 'independent'),
					cross(36, 'paper'),
					cross(37, 'paper')
				]
			},
			{
				id: 's3-l5',
				title: 'Familias y problemas',
				steps: [
					explore(
						'Con 5, 8 y 13 salen dos sumas y dos restas. Si sabes que 8 + 5 = 13, también sabes que 13 − 5 = 8. Toca «Otra cuenta».',
						{ op: 'sub', widget: { type: 'family', a: 13, b: 5 } }
					),
					explore('En un problema, piensa qué pasa. Si algo se junta o llega, sumamos. Si algo se va, se come o se regala, restamos.'),
					family(40, 'guided'),
					addStory(41, 'guided'),
					takeStory(42, 'guided'),
					family(43, 'independent'),
					addStory(44, 'independent'),
					takeStory(45, 'independent'),
					addStory(46, 'independent'),
					family(47, 'paper'),
					takeStory(48, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => To20Problem)[] = [
	(s) => plus(generateMakeTen(s)),
	(s) => minus(generateCross(s)),
	(s) => plus(generateDouble(s, true)),
	(s) => plus(generateTeenSum(s)),
	(s) => crossFamily(s),
	(s) => plus(generateStory(s, 20)),
	(s) => minus(generateTakeStory(s, 20)),
	(s) => minus(generateBack(s, 20))
];

/** Fresh problems for the S3 Unit Check-in (UI: Reto): a mix of every adding and subtracting problem type. */
export function checkInS3(seed = Date.now()): To20Problem[] {
	return checkInProblems(to20, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const s3 = defineUnit({ activity: to20, unit: unitS3, checkIn: checkInS3 });
