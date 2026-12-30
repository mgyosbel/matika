import { mixedNumbers, questionOf, type MixedDemo, type MixedStep } from '$lib/activities/mixed-numbers/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Lesson, Unit } from '$lib/engine/types';
import { generateMixed, type MixedProblem } from '$lib/math/mixed-numbers';
import { defineUnit } from './unit';

const practice = (problem: MixedProblem, support: 'guided' | 'independent' | 'paper', text?: string): MixedStep => ({
	kind: 'practice',
	support,
	problem,
	text: text ?? questionOf(problem)
});

export function unitF7(seed = 710): Unit<MixedProblem, MixedDemo> {
	const l1: Lesson<MixedProblem, MixedDemo> = {
		id: 'l1',
		title: 'Fracciones impropias y números mixtos',
		steps: [
			{
				kind: 'explore',
				text: 'Cuando el numerador es mayor que el denominador, tenemos más de un entero. Un número mixto junta los enteros completos y la fracción que sobra.',
				widget: { kind: 'to-mixed', whole: 1, num: 3, den: 4, visual: 'bar', caption: '7/4 = 1 y 3/4' }
			},
			practice(generateMixed(seed + 1, { kind: 'to-mixed', dens: [2, 3, 4], maxWhole: 2, visual: 'bar' }), 'guided'),
			practice(generateMixed(seed + 2, { kind: 'to-mixed', dens: [3, 4, 6], maxWhole: 2, visual: 'circle' }), 'guided'),
			practice(generateMixed(seed + 3, { kind: 'to-mixed', dens: [2, 4, 5], maxWhole: 2, visual: 'bar' }), 'independent'),
			practice(generateMixed(seed + 4, { kind: 'to-mixed', dens: [3, 4, 6], maxWhole: 2, visual: 'circle' }), 'independent')
		]
	};

	const l2: Lesson<MixedProblem, MixedDemo> = {
		id: 'l2',
		title: 'De fracción impropia a número mixto',
		steps: [
			{
				kind: 'explore',
				text: 'En la recta numérica contamos los enteros completos que pasamos. También podemos dividir el numerador entre el denominador.',
				widget: { kind: 'to-mixed', whole: 2, num: 1, den: 3, visual: 'line', caption: '7 : 3 = 2 y sobra 1 → 2 y 1/3' }
			},
			practice(generateMixed(seed + 11, { kind: 'to-mixed', dens: [3, 4, 5], maxWhole: 2, visual: 'line' }), 'guided'),
			practice(generateMixed(seed + 12, { kind: 'to-mixed', dens: [2, 4, 6], maxWhole: 3, visual: 'line' }), 'guided'),
			practice(generateMixed(seed + 13, { kind: 'to-mixed', dens: [3, 5, 6, 8], maxWhole: 3, visual: 'bar' }), 'independent'),
			practice(generateMixed(seed + 14, { kind: 'to-mixed', dens: [4, 5, 6, 8], maxWhole: 3, visual: 'line' }), 'independent')
		]
	};

	const l3: Lesson<MixedProblem, MixedDemo> = {
		id: 'l3',
		title: 'De número mixto a fracción impropia',
		steps: [
			{
				kind: 'explore',
				text: 'Para pasar un número mixto a fracción impropia, multiplicamos el entero por el denominador y sumamos el numerador. El denominador no cambia.',
				widget: { kind: 'to-improper', whole: 2, num: 1, den: 4, visual: 'bar', caption: '2 × 4 + 1 = 9 → 9/4' }
			},
			practice(generateMixed(seed + 21, { kind: 'to-improper', dens: [2, 3, 4], maxWhole: 2, visual: 'bar' }), 'guided'),
			practice(generateMixed(seed + 22, { kind: 'to-improper', dens: [3, 4, 5], maxWhole: 2, visual: 'circle' }), 'guided'),
			practice(generateMixed(seed + 23, { kind: 'to-improper', dens: [3, 4, 6, 8], maxWhole: 3, visual: 'line' }), 'independent'),
			practice(generateMixed(seed + 24, { kind: 'to-improper', dens: [4, 5, 6], maxWhole: 3, visual: 'bar' }), 'independent')
		]
	};

	const l4: Lesson<MixedProblem, MixedDemo> = {
		id: 'l4',
		title: 'Problemas y cuaderno',
		steps: [
			practice(generateMixed(seed + 31, { kind: 'to-mixed', word: true, context: 'pizza', visual: 'circle' }), 'guided'),
			practice(generateMixed(seed + 32, { kind: 'to-improper', word: true, context: 'chocolate', visual: 'bar' }), 'guided'),
			practice(generateMixed(seed + 33, { kind: 'to-mixed', word: true, context: 'agua', visual: 'bar' }), 'independent'),
			practice(
				generateMixed(seed + 34, { kind: 'to-mixed', dens: [3, 4, 5], maxWhole: 3, visual: 'bar' }),
				'paper',
				'En tu cuaderno: dibuja los enteros y la parte que sobra, y escribe el número mixto.'
			),
			practice(
				generateMixed(seed + 35, { kind: 'to-improper', dens: [3, 4, 6], maxWhole: 3, visual: 'circle' }),
				'paper',
				'En tu cuaderno: calcula entero × denominador + numerador y escribe la fracción impropia.'
			)
		]
	};

	return {
		id: 'f7',
		title: 'Números mixtos',
		lessons: [l1, l2, l3, l4]
	};
}

export function checkInF7(seed = 7700): MixedProblem[] {
	const generators: Array<(s: number) => MixedProblem> = [
		(s) => generateMixed(s, { kind: 'to-mixed', dens: [2, 3, 4], maxWhole: 2, visual: 'bar' }),
		(s) => generateMixed(s, { kind: 'to-improper', dens: [2, 3, 4], maxWhole: 2, visual: 'bar' }),
		(s) => generateMixed(s, { kind: 'to-mixed', dens: [3, 4, 6], maxWhole: 2, visual: 'circle' }),
		(s) => generateMixed(s, { kind: 'to-improper', dens: [3, 4, 5], maxWhole: 2, visual: 'circle' }),
		(s) => generateMixed(s, { kind: 'to-mixed', dens: [3, 4, 5], maxWhole: 3, visual: 'line' }),
		(s) => generateMixed(s, { kind: 'to-improper', dens: [3, 4, 6], maxWhole: 3, visual: 'line' }),
		(s) => generateMixed(s, { kind: 'to-mixed', word: true, context: 'pizza', visual: 'circle' }),
		(s) => generateMixed(s, { kind: 'to-improper', word: true, context: 'cinta', visual: 'bar' })
	];
	return checkInProblems(mixedNumbers, (s, i) => generators[i % generators.length](s), seed, 8);
}

export const f7 = defineUnit({
	activity: mixedNumbers,
	unit: unitF7,
	checkIn: checkInF7
});
