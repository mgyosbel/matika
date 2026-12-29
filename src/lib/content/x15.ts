import {
	chain,
	combined,
	EVAL_TEXT,
	PICK_TEXT,
	STEP_TEXT,
	STORY_TEXT,
	type CombinedDemo,
	type CombinedProblem,
	type CombinedStep
} from '$lib/activities/combined/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { COMB_STORY_TYPES, evaluate, generateExpr, generateStory, storyExpr, type CombStoryType, type ExprKind } from '$lib/math/combined';
import { defineUnit } from './unit';

const explore = (text: string, widget?: CombinedDemo): CombinedStep => ({ kind: 'explore', text, widget });
const shown = (expr: string): CombinedDemo => ({ expr, steps: true });

/**
 * Unit X15 · Operaciones combinadas. Brackets first → × and : before + and −, same level left to right →
 * step by step → writing a story as an expression.
 */
export function unitX15(seed = Date.now()): Unit<CombinedProblem, CombinedDemo> {
	const TEXT = { pick: PICK_TEXT, step: STEP_TEXT, eval: EVAL_TEXT };
	const ex = (s: number, task: 'pick' | 'step' | 'eval', kind: ExprKind, support: Support, template?: number): CombinedStep => ({
		kind: 'practice',
		text: TEXT[task][support],
		support,
		problem: { task, expr: generateExpr(seed + s, kind, template) }
	});
	const story = (s: number, type: CombStoryType, support: Support): CombinedStep => ({
		kind: 'practice',
		text: STORY_TEXT[support],
		support,
		problem: { task: 'story', story: generateStory(seed + s, type) }
	});
	const evalStory = (s: number, type: CombStoryType, support: Support): CombinedStep => ({
		kind: 'practice',
		text: EVAL_TEXT[support],
		support,
		problem: { task: 'eval', expr: storyExpr(generateStory(seed + s, type)) }
	});
	const egg = { type: 'two-groups' as const, a: 3, b: 2, c: 4 };
	const marbles = { type: 'groups-plus' as const, a: 2, b: 6, c: 3 };

	return {
		id: 'x15',
		title: 'Operaciones combinadas',
		lessons: [
			{
				id: 'x15-l1',
				title: 'Primero los paréntesis',
				steps: [
					explore(
						`Los paréntesis dicen qué se hace primero. En 8 − (3 + 2), primero va la suma de dentro. ${chain('8 − (3 + 2)')} Sin paréntesis, 8 − 3 + 2 = ${evaluate('8 − 3 + 2')}: no es lo mismo.`,
						shown('8 − (3 + 2)')
					),
					explore(`La operación subrayada es la que va primero. Mira (2 + 4) × 3. ${chain('(2 + 4) × 3')}`, shown('(2 + 4) × 3')),
					ex(1, 'pick', 'brackets', 'guided', 0),
					ex(2, 'pick', 'brackets', 'guided', 2),
					ex(3, 'step', 'brackets', 'guided', 1),
					ex(4, 'eval', 'brackets', 'guided', 0),
					ex(5, 'pick', 'brackets', 'independent', 3),
					ex(6, 'eval', 'brackets', 'independent', 1),
					ex(7, 'eval', 'brackets', 'independent', 2),
					ex(8, 'eval', 'brackets', 'paper')
				]
			},
			{
				id: 'x15-l2',
				title: 'Multiplicar y dividir antes',
				steps: [
					explore(
						`Sin paréntesis, las multiplicaciones y divisiones van antes que las sumas y restas. Mira 3 + 2 × 6. ${chain('3 + 2 × 6')} No vale hacer 3 + 2 primero.`,
						shown('3 + 2 × 6')
					),
					explore(
						`Si las operaciones son del mismo nivel, se hacen en orden, de izquierda a derecha. Mira 10 − 4 + 2. ${chain('10 − 4 + 2')}`,
						shown('10 − 4 + 2')
					),
					ex(20, 'pick', 'priority', 'guided', 0),
					ex(21, 'step', 'priority', 'guided', 2),
					ex(22, 'eval', 'priority', 'guided', 1),
					ex(23, 'eval', 'same-level', 'guided', 0),
					ex(24, 'pick', 'same-level', 'independent', 3),
					ex(25, 'step', 'priority', 'independent', 3),
					ex(26, 'eval', 'same-level', 'independent', 2),
					ex(27, 'eval', 'priority', 'independent'),
					ex(28, 'eval', 'priority', 'paper'),
					ex(29, 'eval', 'same-level', 'paper')
				]
			},
			{
				id: 'x15-l3',
				title: 'Paso a paso',
				steps: [
					explore(
						`Con varias operaciones, se hace una cada vez y se copia lo demás. Primero los paréntesis, luego × y :, por último + y −. Mira 20 − 3 × (5 − 2). ${chain('20 − 3 × (5 − 2)')}`,
						shown('20 − 3 × (5 − 2)')
					),
					ex(40, 'step', 'three', 'guided', 0),
					ex(41, 'step', 'three', 'guided', 1),
					ex(42, 'eval', 'three', 'guided', 2),
					ex(43, 'eval', 'three', 'guided', 3),
					ex(44, 'step', 'three', 'independent', 2),
					ex(45, 'eval', 'three', 'independent', 0),
					ex(46, 'eval', 'three', 'independent', 1),
					ex(47, 'eval', 'three', 'paper'),
					ex(48, 'eval', 'three', 'paper')
				]
			},
			{
				id: 'x15-l4',
				title: 'Del problema a la cuenta',
				steps: [
					explore(
						`Lucía tiene 2 bolsas de 6 canicas y 3 canicas sueltas. Las bolsas se multiplican y las sueltas se suman: ${storyExpr(marbles)}. La multiplicación ya va antes, sin paréntesis. ${chain(storyExpr(marbles))}`,
						{ expr: storyExpr(marbles), story: marbles, steps: true }
					),
					explore(
						`En una caja hay 3 filas de 4 huevos, y en otra, 2 filas de 4. Primero juntamos las filas, así que la suma va entre paréntesis: ${storyExpr(egg)}. ${chain(storyExpr(egg))}`,
						{ expr: storyExpr(egg), story: egg, steps: true }
					),
					story(60, 'groups-plus', 'guided'),
					story(61, 'two-groups', 'guided'),
					story(62, 'share-after', 'guided'),
					evalStory(63, 'share-after', 'guided'),
					story(64, 'eat-packs', 'independent'),
					story(65, 'share-after', 'independent'),
					evalStory(66, 'eat-packs', 'independent'),
					story(67, 'two-groups', 'paper'),
					evalStory(68, 'two-groups', 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const MIX: ((seed: number) => CombinedProblem)[] = [
	(s) => ({ task: 'pick', expr: generateExpr(s, 'brackets') }),
	(s) => ({ task: 'eval', expr: generateExpr(s, 'priority') }),
	(s) => ({ task: 'step', expr: generateExpr(s, 'three') }),
	(s) => ({ task: 'eval', expr: generateExpr(s, 'same-level') }),
	(s) => ({ task: 'story', story: generateStory(s, COMB_STORY_TYPES[s % COMB_STORY_TYPES.length]) }),
	(s) => ({ task: 'eval', expr: generateExpr(s, 'brackets') }),
	(s) => ({ task: 'eval', expr: generateExpr(s, 'three') }),
	(s) => ({ task: 'story', story: generateStory(s, COMB_STORY_TYPES[(s + 2) % COMB_STORY_TYPES.length]) })
];

/** Fresh problems for the X15 Unit Check-in (UI: Reto): brackets, priority, the same level, three operations and two stories. */
export function checkInX15(seed = Date.now()): CombinedProblem[] {
	return checkInProblems(combined, (s, i) => MIX[i % MIX.length](s), seed, CHECK_IN_SIZE);
}

export const x15 = defineUnit({ activity: combined, unit: unitX15, checkIn: checkInX15 });
