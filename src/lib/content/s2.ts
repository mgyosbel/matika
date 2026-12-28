import { subtraction10, type SubDemo, type SubStep } from '$lib/activities/sub10/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import {
	generateBack,
	generateCompare,
	generateDiff,
	generateFamily,
	generateMissing,
	generateStory,
	generateTake,
	type SubProblem,
	type Thing
} from '$lib/math/subtraction10';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: SubProblem): SubStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: SubDemo): SubStep => ({ kind: 'explore', text, widget });

function takeText(support: Support, p: { a: number; b: number; thing: Thing }): string {
	const [los, quedan] = p.thing === 'canica' ? ['las', '¿Cuántas quedan?'] : ['los', '¿Cuántos quedan?'];
	if (support === 'guided') return `Quitamos ${los} que tienen una cruz. Toca ${los} que quedan para contar${los}. ${quedan}`;
	if (support === 'independent') return `Quitamos ${los} que tienen una cruz. ${quedan}`;
	return `Dibuja ${p.a} en tu cuaderno y tacha ${p.b}. ${quedan}`;
}
const BACK_TEXT: Record<Support, string> = {
	guided: 'Empieza en el número marcado y mira los saltos hacia atrás. ¿A qué número llegas?',
	independent: 'Empieza en el primer número y cuenta hacia atrás.',
	paper: 'Cuenta hacia atrás. Escribe la resta en tu cuaderno.'
};
const DIFF_TEXT: Record<Support, string> = {
	guided: 'Las que tienen una cruz se quitan. Toca las que quedan para contarlas. ¿Cuánto es la resta?',
	independent: '¿Cuánto es?',
	paper: 'Copia la resta en tu cuaderno y resuélvela.'
};
const missingText = (support: Support, p: { a: number; b: number }) =>
	support === 'guided'
		? `¿Cuánto le falta al ${p.b} para llegar a ${p.a}? Cuenta los saltos en la recta.`
		: support === 'independent'
			? '¿Cuánto falta? Es también el resultado de la resta.'
			: 'Copia las dos cuentas en tu cuaderno y resuélvelas.';
const FAMILY_TEXT: Record<Support, string> = {
	guided: 'Mira la suma de arriba: tiene los mismos tres números. ¿Cuánto es la resta?',
	independent: 'Mira la suma de arriba. ¿Cuánto es la resta?',
	paper: 'Copia la suma y la resta en tu cuaderno. ¿Cuánto es la resta?'
};
const STORY_TEXT: Record<Support, string> = {
	guided: 'Lee el problema. Mira el dibujo: cada bolita es una cosa, y las que tienen cruz se quitan.',
	independent: 'Lee el problema y piensa: ¿qué se quita?',
	paper: 'Escribe la resta del problema en tu cuaderno y resuélvela.'
};
const COMPARE_TEXT: Record<Support, string> = {
	guided: 'Lee el problema. Empareja cada bolita de abajo con una de arriba: ¿cuántas de arriba se quedan sin pareja?',
	independent: 'Lee el problema: ¿cuántos más? Resta los dos números.',
	paper: 'Escribe la resta del problema en tu cuaderno y resuélvela.'
};

/** Unit S2 · Restas hasta 10. Each Lesson goes concrete → pictorial → abstract. */
export function unitS2(seed = Date.now()): Unit<SubProblem, SubDemo> {
	const take = (s: number, support: Support, max = 10) => {
		const p = generateTake(seed + s, max);
		return step(takeText(support, p), support, p);
	};
	const back = (s: number, support: Support) => step(BACK_TEXT[support], support, generateBack(seed + s));
	const diff = (s: number, support: Support) => step(DIFF_TEXT[support], support, generateDiff(seed + s));
	const missing = (s: number, support: Support) => {
		const p = generateMissing(seed + s);
		return step(missingText(support, p), support, p);
	};
	const family = (s: number, support: Support) => step(FAMILY_TEXT[support], support, generateFamily(seed + s));
	const story = (s: number, support: Support) => step(STORY_TEXT[support], support, generateStory(seed + s));
	const compare = (s: number, support: Support) => step(COMPARE_TEXT[support], support, generateCompare(seed + s));
	const fixedTake = { type: 'take', a: 6, b: 2, thing: 'canica' } as const;

	return {
		id: 's2',
		title: 'Restas hasta 10',
		lessons: [
			{
				id: 's2-l1',
				title: 'Quitar',
				steps: [
					explore('Hay 5 canicas. Quitamos 2. Toca «Quitar uno» hasta quitar 2 y mira cuántas quedan.', { type: 'take', a: 5, b: 2 }),
					explore('Ahora hay 7 cromos y quitamos 3. ¿Cuántos quedan?', { type: 'take', a: 7, b: 3, thing: 'cromo' }),
					step(takeText('guided', fixedTake), 'guided', fixedTake),
					take(1, 'guided', 7),
					take(2, 'guided'),
					take(3, 'independent'),
					take(4, 'independent'),
					take(5, 'independent'),
					take(6, 'paper', 8)
				]
			},
			{
				id: 's2-l2',
				title: 'Contar hacia atrás',
				steps: [
					explore('Para restar podemos contar hacia atrás. 8 − 3: empezamos en el 8, que no se cuenta, y saltamos 3 veces: 7, 6, 5. Toca «Saltar −1».', {
						type: 'back',
						a: 8,
						b: 3
					}),
					explore('Ahora 6 − 2: empieza en el 6 y salta 2 veces hacia atrás.', { type: 'back', a: 6, b: 2 }),
					step(BACK_TEXT.guided, 'guided', { type: 'back', a: 7, b: 2 }),
					back(10, 'guided'),
					back(11, 'guided'),
					back(12, 'independent'),
					back(13, 'independent'),
					back(14, 'independent'),
					back(15, 'independent'),
					back(16, 'paper')
				]
			},
			{
				id: 's2-l3',
				title: 'Los signos − y =',
				steps: [
					explore(
						'El signo − significa quitar, y el signo = significa «igual a»: lo de un lado vale lo mismo que lo del otro. 9 − 4 = 5 se lee «nueve menos cuatro igual a cinco». Quita 4 canicas.',
						{ type: 'take', a: 9, b: 4 }
					),
					diff(30, 'guided'),
					diff(31, 'guided'),
					diff(32, 'guided'),
					diff(33, 'independent'),
					diff(34, 'independent'),
					diff(35, 'independent'),
					diff(36, 'independent'),
					diff(37, 'paper'),
					diff(38, 'paper')
				]
			},
			{
				id: 's2-l4',
				title: '¿Cuánto falta?',
				steps: [
					explore(
						'Restar es buscar lo que falta. 5 + ? = 8 es lo mismo que 8 − 5: desde el 5 hasta el 8 faltan 3. Con 3, 5 y 8 salen dos sumas y dos restas. Toca «Otra cuenta».',
						{ type: 'family', a: 8, b: 5 }
					),
					missing(40, 'guided'),
					missing(41, 'guided'),
					family(42, 'guided'),
					missing(43, 'independent'),
					family(44, 'independent'),
					missing(45, 'independent'),
					family(46, 'independent'),
					missing(47, 'paper'),
					family(48, 'paper')
				]
			},
			{
				id: 's2-l5',
				title: 'Problemas de restar',
				steps: [
					explore('En un problema hay que pensar qué pasa. Si algo se va, se come o se regala, se quita: ¡restamos!'),
					explore(
						'Si preguntan «¿cuántos más?», también restamos. Lucía tiene 7 canicas y Hugo tiene 4. Al emparejarlas, 3 de Lucía se quedan sin pareja: 7 − 4 = 3. Lucía tiene 3 más.',
						{ type: 'compare', a: 7, b: 4 }
					),
					story(50, 'guided'),
					compare(51, 'guided'),
					story(52, 'guided'),
					story(53, 'independent'),
					compare(54, 'independent'),
					story(55, 'independent'),
					compare(56, 'independent'),
					story(57, 'paper'),
					compare(58, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => SubProblem)[] = [
	(s) => generateDiff(s),
	(s) => generateBack(s),
	(s) => generateMissing(s),
	(s) => generateStory(s),
	(s) => generateFamily(s),
	(s) => generateCompare(s)
];

/** Fresh problems for the S2 Unit Check-in (UI: Reto): a mix of every problem type but taking away in a ten-frame. */
export function checkInS2(seed = Date.now()): SubProblem[] {
	return checkInProblems(subtraction10, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const s2 = defineUnit({ activity: subtraction10, unit: unitS2, checkIn: checkInS2 });
