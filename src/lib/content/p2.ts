import { equality, type EqDemo, type EqStep } from '$lib/activities/equality/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateBlank, generateStory, generateTrueFalse, type BlankForm, type EqProblem, type TfForm } from '$lib/math/equality';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: EqProblem): EqStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: EqDemo): EqStep => ({ kind: 'explore', text, widget });

const TF_TEXT: Record<Support, string> = {
	guided: 'Mira la balanza y calcula cada lado. ¿Es verdadera o falsa?',
	independent: 'Calcula cada lado del =. ¿Es verdadera o falsa?',
	paper: 'Cópialo en tu cuaderno y calcula cada lado. ¿Es verdadera o falsa?'
};
const BLANK_TEXT: Record<Support, string> = {
	guided: 'La balanza está recta: los dos lados valen lo mismo. ¿Qué número falta?',
	independent: '¿Qué número falta para que los dos lados valgan lo mismo?',
	paper: 'Copia la igualdad en tu cuaderno y escribe el número que falta.'
};
const STORY_TEXT: Record<Support, string> = {
	guided: 'Lee el problema. La igualdad y la balanza te ayudan: ¿qué número falta?',
	independent: 'Lee el problema y piensa qué número falta.',
	paper: 'Escribe en tu cuaderno la igualdad con el hueco y resuélvela.'
};

/** Unit P2 · El número que falta: the = as a balanza, then the missing number anywhere in an equality. */
export function unitP2(seed = Date.now()): Unit<EqProblem, EqDemo> {
	const tf = (s: number, support: Support, form: TfForm, truth: boolean) =>
		step(TF_TEXT[support], support, generateTrueFalse(seed + s, form, truth));
	const blank = (s: number, support: Support, form: BlankForm) => step(BLANK_TEXT[support], support, generateBlank(seed + s, form));
	const story = (s: number, support: Support, join: boolean) => step(STORY_TEXT[support], support, generateStory(seed + s, join));

	return {
		id: 'p2',
		title: 'El número que falta',
		lessons: [
			{
				id: 'p2-l1',
				title: 'El = es una balanza',
				steps: [
					explore('El = significa «igual a»: lo que hay a un lado vale lo mismo que lo que hay al otro. Como una balanza recta: 8 = 8.', {
						left: { a: 8 },
						right: { a: 8 }
					}),
					explore('5 + 3 vale 8, así que la balanza sigue recta: 5 + 3 = 8. Y también 8 = 5 + 3: se lee igual en los dos sentidos.', {
						left: { a: 8 },
						right: { a: 5, op: '+', b: 3 }
					}),
					explore('5 + 3 y 9 no valen lo mismo: la balanza baja del lado que vale más. Entre ellos no podemos poner un =.', {
						left: { a: 5, op: '+', b: 3 },
						right: { a: 9 }
					}),
					explore('A los dos lados puede haber una cuenta. 5 + 3 vale 8 y 4 + 4 también vale 8: 5 + 3 = 4 + 4.', {
						left: { a: 5, op: '+', b: 3 },
						right: { a: 4, op: '+', b: 4 }
					}),
					tf(1, 'guided', 'same', true),
					tf(2, 'guided', 'left', false),
					tf(3, 'guided', 'right', true),
					tf(4, 'independent', 'right', false),
					tf(5, 'independent', 'both', true),
					tf(6, 'independent', 'left', true),
					tf(7, 'independent', 'both', false),
					tf(8, 'paper', 'right', true)
				]
			},
			{
				id: 'p2-l2',
				title: 'El número que falta',
				steps: [
					explore('7 + ? = 12. La balanza está recta: los dos lados valen 12. ¿Cuánto le falta a 7 para llegar a 12? 5, porque 7 + 5 = 12.', {
						left: { a: 7, op: '+', b: null },
						right: { a: 12 }
					}),
					explore('13 − ? = 6: a 13 le quitamos un número y quedan 6. Como 13 − 6 = 7, quitamos 7: 13 − 7 = 6.', {
						left: { a: 13, op: '-', b: null },
						right: { a: 6 }
					}),
					blank(10, 'guided', 'add'),
					blank(11, 'guided', 'sub-start'),
					blank(12, 'guided', 'sub-change'),
					blank(13, 'independent', 'add'),
					blank(14, 'independent', 'sub-change'),
					blank(15, 'independent', 'sub-start'),
					blank(16, 'independent', 'add'),
					blank(17, 'paper', 'sub-start')
				]
			},
			{
				id: 'p2-l3',
				title: 'A los dos lados del =',
				steps: [
					explore('El número que falta también puede estar a la derecha: 12 = 7 + ?. Los dos lados valen 12, así que falta el 5.', {
						left: { a: 12 },
						right: { a: 7, op: '+', b: null }
					}),
					explore('5 + 3 = 4 + ?. Primero calcula el lado completo: 5 + 3 = 8. El otro lado también tiene que valer 8: 4 + 4 = 8.', {
						left: { a: 5, op: '+', b: 3 },
						right: { a: 4, op: '+', b: null }
					}),
					blank(20, 'guided', 'add-right'),
					blank(21, 'guided', 'both'),
					blank(22, 'guided', 'sub-right'),
					blank(23, 'independent', 'both'),
					tf(24, 'independent', 'both', false),
					blank(25, 'independent', 'add-right'),
					blank(26, 'independent', 'both'),
					tf(27, 'independent', 'both', true),
					blank(28, 'paper', 'both'),
					blank(29, 'paper', 'sub-right')
				]
			},
			{
				id: 'p2-l4',
				title: '¿Cuántos había al principio?',
				steps: [
					explore(
						'Lucía tenía unos cromos. Le han dado 5 más y ahora tiene 12. No sabemos cuántos tenía: es el número que falta. ? + 5 = 12, y como 7 + 5 = 12, tenía 7.',
						{ left: { a: null, op: '+', b: 5 }, right: { a: 12 } }
					),
					explore('Pablo tenía unas canicas. Ha regalado 4 y le quedan 9: ? − 4 = 9. Antes de regalar tenía más: 9 + 4 = 13, y 13 − 4 = 9.', {
						left: { a: null, op: '-', b: 4 },
						right: { a: 9 }
					}),
					story(30, 'guided', true),
					story(31, 'guided', false),
					story(32, 'independent', true),
					story(33, 'independent', false),
					blank(34, 'independent', 'both'),
					story(35, 'independent', true),
					story(36, 'independent', false),
					story(37, 'paper', true),
					story(38, 'paper', false)
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => EqProblem)[] = [
	(s) => generateTrueFalse(s, 'both', s % 2 === 0),
	(s) => generateBlank(s, 'add'),
	(s) => generateBlank(s, 'sub-start'),
	(s) => generateBlank(s, 'sub-change'),
	(s) => generateBlank(s, 'add-right'),
	(s) => generateBlank(s, 'both'),
	(s) => generateStory(s, true),
	(s) => generateStory(s, false)
];

/** Fresh problems for the P2 Unit Check-in (UI: Reto): a true-or-false item, every blank form and both stories. */
export function checkInP2(seed = Date.now()): EqProblem[] {
	return checkInProblems(equality, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const p2 = defineUnit({ activity: equality, unit: unitP2, checkIn: checkInP2 });
