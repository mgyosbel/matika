import { fractionAddUnlike, questionOf, type AddUnlikeDemo, type AddUnlikeStep } from '$lib/activities/fraction-add-unlike/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Lesson, Unit } from '$lib/engine/types';
import { generateAddUnlike, type AddUnlikeProblem } from '$lib/math/fraction-add-unlike';
import { defineUnit } from './unit';

const practice = (problem: AddUnlikeProblem, support: 'guided' | 'independent' | 'paper', text?: string): AddUnlikeStep => ({
	kind: 'practice',
	support,
	problem,
	text: text ?? questionOf(problem)
});

export function unitF6b(seed = 620): Unit<AddUnlikeProblem, AddUnlikeDemo> {
	const l1: Lesson<AddUnlikeProblem, AddUnlikeDemo> = {
		id: 'l1',
		title: 'Denominadores relacionados',
		steps: [
			{
				kind: 'explore',
				text: 'Cuando un denominador es múltiplo del otro, partimos la barra en trozos iguales para tener el mismo denominador y luego sumamos.',
				widget: { op: 'add', a: 1, denA: 2, b: 1, denB: 4, caption: '1/2 = 2/4, así que 2/4 + 1/4 = 3/4' }
			},
			practice(generateAddUnlike(seed + 1, { op: 'add', kind: 'related' }), 'guided'),
			practice(generateAddUnlike(seed + 2, { op: 'sub', kind: 'related' }), 'guided'),
			practice(generateAddUnlike(seed + 3, { op: 'add', kind: 'related' }), 'independent'),
			practice(generateAddUnlike(seed + 4, { op: 'sub', kind: 'related' }), 'independent')
		]
	};

	const l2: Lesson<AddUnlikeProblem, AddUnlikeDemo> = {
		id: 'l2',
		title: 'Denominador común (m.c.m.)',
		steps: [
			{
				kind: 'explore',
				text: 'Si ningún denominador es múltiplo del otro, buscamos el mínimo común múltiplo para convertir las dos fracciones antes de sumar o restar.',
				widget: { op: 'add', a: 1, denA: 2, b: 1, denB: 3, caption: 'm.c.m.(2, 3) = 6 → 3/6 + 2/6 = 5/6' }
			},
			practice(generateAddUnlike(seed + 11, { op: 'add', kind: 'lcm' }), 'guided'),
			practice(generateAddUnlike(seed + 12, { op: 'sub', kind: 'lcm' }), 'guided'),
			practice(generateAddUnlike(seed + 13, { op: 'add', kind: 'lcm' }), 'independent'),
			practice(generateAddUnlike(seed + 14, { op: 'sub', kind: 'lcm' }), 'independent')
		]
	};

	const l3: Lesson<AddUnlikeProblem, AddUnlikeDemo> = {
		id: 'l3',
		title: 'Problemas con distinto denominador',
		steps: [
			practice(generateAddUnlike(seed + 21, { op: 'add', kind: 'related', word: true, context: 'pizza' }), 'guided'),
			practice(generateAddUnlike(seed + 22, { op: 'sub', kind: 'related', word: true, context: 'tarta' }), 'guided'),
			practice(generateAddUnlike(seed + 23, { op: 'add', kind: 'lcm', word: true, context: 'chocolate' }), 'independent'),
			practice(generateAddUnlike(seed + 24, { op: 'sub', kind: 'lcm', word: true, context: 'agua' }), 'independent'),
			practice(generateAddUnlike(seed + 25, { op: 'add', kind: 'lcm', word: true, context: 'camino' }), 'independent')
		]
	};

	const l4: Lesson<AddUnlikeProblem, AddUnlikeDemo> = {
		id: 'l4',
		title: 'Práctica y cuaderno',
		steps: [
			practice(generateAddUnlike(seed + 31, { op: 'add', kind: 'lcm' }), 'independent'),
			practice(generateAddUnlike(seed + 32, { op: 'sub', kind: 'lcm' }), 'independent'),
			practice(
				generateAddUnlike(seed + 33, { op: 'add', kind: 'related' }),
				'paper',
				'En tu cuaderno: busca el denominador común, suma las fracciones y simplifica el resultado.'
			),
			practice(
				generateAddUnlike(seed + 34, { op: 'sub', kind: 'lcm' }),
				'paper',
				'En tu cuaderno: encuentra el m.c.m., resta las fracciones y escribe la fracción irreducible.'
			)
		]
	};

	return {
		id: 'f6b',
		title: 'Sumar y restar fracciones con distinto denominador',
		lessons: [l1, l2, l3, l4]
	};
}

export function checkInF6b(seed = 6700): AddUnlikeProblem[] {
	const generators: Array<(s: number) => AddUnlikeProblem> = [
		(s) => generateAddUnlike(s, { op: 'add', kind: 'related' }),
		(s) => generateAddUnlike(s, { op: 'sub', kind: 'related' }),
		(s) => generateAddUnlike(s, { op: 'add', kind: 'lcm' }),
		(s) => generateAddUnlike(s, { op: 'sub', kind: 'lcm' }),
		(s) => generateAddUnlike(s, { op: 'add', kind: 'related', word: true, context: 'pizza' }),
		(s) => generateAddUnlike(s, { op: 'sub', kind: 'lcm', word: true, context: 'chocolate' }),
		(s) => generateAddUnlike(s, { op: 'add', kind: 'lcm' }),
		(s) => generateAddUnlike(s, { op: 'sub', kind: 'related' })
	];
	return checkInProblems(fractionAddUnlike, (s, i) => generators[i % generators.length](s), seed, 8);
}

export const f6b = defineUnit({
	activity: fractionAddUnlike,
	unit: unitF6b,
	checkIn: checkInF6b
});
