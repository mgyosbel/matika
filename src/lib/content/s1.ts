import { addition, type AddDemo, type AddStep } from '$lib/activities/addition/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateBond,
	generateCountOn,
	generateJoin,
	generateStory,
	generateSum,
	generateTurn,
	type AddProblem
} from '$lib/math/addition';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: AddProblem): AddStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: AddDemo): AddStep => ({ kind: 'explore', text, widget });

const JOIN_TEXT: Record<Support, string> = {
	guided: 'Toca cada uno para contarlos todos. ¿Cuántos hay en total?',
	independent: '¿Cuántos hay en total?',
	paper: 'Dibuja los dos grupos en tu cuaderno y cuéntalos todos. ¿Cuántos hay?'
};
const COUNT_ON_TEXT: Record<Support, string> = {
	guided: 'Empieza en el número más grande y cuenta los saltos. ¿A qué número llegas?',
	independent: 'Empieza en el más grande y cuenta hacia delante.',
	paper: 'Cuenta hacia delante desde el más grande. Escribe la suma en tu cuaderno.'
};
const BOND_TEXT: Record<Support, string> = {
	guided: '¿Cuántas casillas vacías quedan? Ese es su amigo del 10.',
	independent: '¿Cuál es su amigo del 10?',
	paper: 'Escribe la pareja en tu cuaderno. ¿Cuál es el amigo del 10?'
};
const SUM_TEXT: Record<Support, string> = {
	guided: 'Cuenta las canicas. ¿Cuánto es la suma?',
	independent: '¿Cuánto es?',
	paper: 'Copia la suma en tu cuaderno y resuélvela.'
};
const STORY_TEXT: Record<Support, string> = {
	guided: 'Lee el problema. Mira el dibujo para ayudarte: cada bolita es una cosa del problema.',
	independent: 'Lee el problema y piensa: ¿qué juntamos?',
	paper: 'Escribe la suma del problema en tu cuaderno y resuélvela.'
};

/** Unit S1 · Sumas hasta 10. Each Lesson goes concrete → pictorial → abstract. */
export function unitS1(seed = Date.now()): Unit<AddProblem, AddDemo> {
	const join = (s: number, support: Support, max = 10) => step(JOIN_TEXT[support], support, generateJoin(seed + s, max));
	const countOn = (s: number, support: Support, order?: 'big-first' | 'small-first') =>
		step(COUNT_ON_TEXT[support], support, generateCountOn(seed + s, order));
	const bond = (s: number, support: Support) => step(BOND_TEXT[support], support, generateBond(seed + s));
	const sum = (s: number, support: Support) => step(SUM_TEXT[support], support, generateSum(seed + s));
	const turn = (s: number, support: Support) =>
		step('Mira la suma de arriba. Si damos la vuelta a los números, ¿cuánto es?', support, generateTurn(seed + s));
	const story = (s: number, support: Support) => step(STORY_TEXT[support], support, generateStory(seed + s));

	return {
		id: 's1',
		title: 'Sumas hasta 10',
		lessons: [
			{
				id: 's1-l1',
				title: 'Juntar',
				steps: [
					explore('Tenemos 3 canicas azules y 2 naranjas. Las juntamos. Toca cada una para contarlas todas.', { type: 'frame', a: 3, b: 2 }),
					explore('Ahora 4 cromos azules y 3 naranjas. ¿Cuántos hay al juntarlos? Tócalos.', { type: 'frame', a: 4, b: 3, thing: 'cromo' }),
					step(JOIN_TEXT.guided, 'guided', { type: 'join', a: 2, b: 4, thing: 'canica' }),
					join(1, 'guided', 7),
					join(2, 'guided'),
					join(3, 'independent'),
					join(4, 'independent'),
					join(5, 'independent'),
					join(6, 'paper', 8)
				]
			},
			{
				id: 's1-l2',
				title: 'Contar hacia delante',
				steps: [
					explore('No hace falta contarlo todo. Empezamos en el 6 y saltamos 2 veces: 7, 8. Toca «Saltar».', { type: 'track', a: 6, b: 2 }),
					explore('Truco: empieza siempre por el número más grande. 2 + 7: empezamos en el 7. ¡Salta!', { type: 'track', a: 2, b: 7 }),
					step(COUNT_ON_TEXT.guided, 'guided', { type: 'count-on', a: 5, b: 3 }),
					countOn(10, 'guided', 'big-first'),
					step('Ojo: el número más grande va segundo. Empieza por él.', 'guided', generateCountOn(seed + 11, 'small-first')),
					countOn(12, 'independent'),
					countOn(13, 'independent', 'small-first'),
					countOn(14, 'independent'),
					countOn(15, 'independent'),
					countOn(16, 'paper')
				]
			},
			{
				id: 's1-l3',
				title: 'Los amigos del 10',
				steps: [
					explore('Dos números son amigos del 10 cuando juntos llenan el marco de diez. Toca «Otro amigo» para verlos todos.', {
						type: 'bonds'
					}),
					step(BOND_TEXT.guided, 'guided', { type: 'bond', part: 7, whole: 10 }),
					bond(20, 'guided'),
					bond(21, 'guided'),
					bond(22, 'independent'),
					bond(23, 'independent'),
					bond(24, 'independent'),
					bond(25, 'independent'),
					bond(26, 'paper'),
					bond(27, 'paper')
				]
			},
			{
				id: 's1-l4',
				title: 'Los signos + y =',
				steps: [
					explore('El signo + significa juntar, y el signo = significa «igual a»: lo de un lado vale lo mismo que lo del otro. 3 + 5 = 8 se lee «tres más cinco igual a ocho».', {
						type: 'frame',
						a: 3,
						b: 5
					}),
					explore('Si damos la vuelta a los números, la suma no cambia: 3 + 5 = 5 + 3. Toca «Dar la vuelta».', {
						type: 'turn',
						a: 3,
						b: 5
					}),
					sum(30, 'guided'),
					sum(31, 'guided'),
					turn(32, 'guided'),
					sum(33, 'independent'),
					sum(34, 'independent'),
					turn(35, 'independent'),
					sum(36, 'independent'),
					sum(37, 'paper'),
					sum(38, 'paper')
				]
			},
			{
				id: 's1-l5',
				title: 'Problemas de sumar',
				steps: [
					explore(
						'En un problema hay que pensar qué pasa. Si algo se junta, se añade o llega, ¡sumamos! Busca los dos números y júntalos.'
					),
					story(40, 'guided'),
					story(41, 'guided'),
					story(42, 'guided'),
					story(43, 'independent'),
					story(44, 'independent'),
					story(45, 'independent'),
					story(46, 'independent'),
					story(47, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => AddProblem)[] = [
	(s) => generateSum(s),
	(s) => generateCountOn(s),
	(s) => generateBond(s),
	(s) => generateStory(s),
	(s) => generateTurn(s)
];

/** Fresh problems for the S1 Unit Check-in (UI: Reto): a mix of every problem type but joining. */
export function checkInS1(seed = Date.now()): AddProblem[] {
	return checkInProblems(addition, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const s1 = defineUnit({ activity: addition, unit: unitS1, checkIn: checkInS1 });
