import { fractionMultiply, questionOf, type MultiplyDemo, type MultiplyStep } from '$lib/activities/fraction-multiply/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Lesson, Unit } from '$lib/engine/types';
import { generateMultiply, type MultiplyProblem } from '$lib/math/fraction-multiply';
import { defineUnit } from './unit';

const practice = (problem: MultiplyProblem, support: 'guided' | 'independent' | 'paper', text?: string): MultiplyStep => ({
	kind: 'practice',
	support,
	problem,
	text: text ?? questionOf(problem)
});

export function unitF14(seed = 1410): Unit<MultiplyProblem, MultiplyDemo> {
	const l1: Lesson<MultiplyProblem, MultiplyDemo> = {
		id: 'l1',
		title: 'Número por fracción',
		steps: [
			{
				kind: 'explore',
				text: 'Multiplicar un número entero por una fracción es repetir esa fracción varias veces. Multiplicamos el entero por el numerador y el denominador se queda igual.',
				widget: { type: 'whole', whole: 3, num: 2, den: 5, caption: '3 × 2/5 = 6/5' }
			},
			practice(generateMultiply(seed + 1, { type: 'whole' }), 'guided'),
			practice(generateMultiply(seed + 2, { type: 'whole' }), 'guided'),
			practice(generateMultiply(seed + 3, { type: 'whole' }), 'independent'),
			practice(generateMultiply(seed + 4, { type: 'whole' }), 'independent')
		]
	};

	const l2: Lesson<MultiplyProblem, MultiplyDemo> = {
		id: 'l2',
		title: 'Fracción por fracción',
		steps: [
			{
				kind: 'explore',
				text: 'Para multiplicar dos fracciones, dibujamos una cuadrícula. Multiplicamos los numeradores entre sí y los denominadores entre sí.',
				widget: { type: 'fraction', a: 2, b: 3, c: 1, d: 4, caption: '2 × 1 = 2 casillas de 12' }
			},
			practice(generateMultiply(seed + 11, { type: 'fraction' }), 'guided'),
			practice(generateMultiply(seed + 12, { type: 'fraction' }), 'guided'),
			practice(generateMultiply(seed + 13, { type: 'fraction' }), 'independent'),
			practice(generateMultiply(seed + 14, { type: 'fraction' }), 'independent')
		]
	};

	const l3: Lesson<MultiplyProblem, MultiplyDemo> = {
		id: 'l3',
		title: 'Simplificar y problemas',
		steps: [
			practice(generateMultiply(seed + 21, { type: 'whole', simplify: true }), 'guided'),
			practice(generateMultiply(seed + 22, { type: 'fraction', simplify: true }), 'guided'),
			practice(generateMultiply(seed + 23, { type: 'whole', word: true }), 'independent'),
			practice(generateMultiply(seed + 24, { type: 'fraction', word: true }), 'independent'),
			practice(generateMultiply(seed + 25, { type: 'fraction', simplify: true }), 'independent')
		]
	};

	const l4: Lesson<MultiplyProblem, MultiplyDemo> = {
		id: 'l4',
		title: 'Práctica y cuaderno',
		steps: [
			practice(generateMultiply(seed + 31, { type: 'whole' }), 'independent'),
			practice(generateMultiply(seed + 32, { type: 'fraction' }), 'independent'),
			practice(
				generateMultiply(seed + 33, { type: 'whole', simplify: true }),
				'paper',
				'En tu cuaderno: dibuja las barras repetidas, multiplica y simplifica el resultado.'
			),
			practice(
				generateMultiply(seed + 34, { type: 'fraction', simplify: true }),
				'paper',
				'En tu cuaderno: dibuja la cuadrícula, multiplica las fracciones y simplifica.'
			)
		]
	};

	return {
		id: 'f14',
		title: 'Multiplicar fracciones',
		lessons: [l1, l2, l3, l4]
	};
}

export function checkInF14(seed = 14600): MultiplyProblem[] {
	const generators: Array<(s: number) => MultiplyProblem> = [
		(s) => generateMultiply(s, { type: 'whole' }),
		(s) => generateMultiply(s, { type: 'fraction' }),
		(s) => generateMultiply(s, { type: 'whole', simplify: true }),
		(s) => generateMultiply(s, { type: 'fraction', simplify: true }),
		(s) => generateMultiply(s, { type: 'whole', word: true }),
		(s) => generateMultiply(s, { type: 'fraction', word: true }),
		(s) => generateMultiply(s, { type: 'whole' }),
		(s) => generateMultiply(s, { type: 'fraction' })
	];
	return checkInProblems(fractionMultiply, (s, i) => generators[i % generators.length](s), seed, 8);
}

export const f14 = defineUnit({
	activity: fractionMultiply,
	unit: unitF14,
	checkIn: checkInF14
});
