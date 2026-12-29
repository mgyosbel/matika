import { fractionAddSame, questionOf, type AddSameDemo, type AddSameStep } from '$lib/activities/fraction-add-same/activity';
import type { Lesson, Unit } from '$lib/engine/types';
import { generateAddSame, type AddSameProblem } from '$lib/math/fraction-add-same';
import { checkInProblems } from '$lib/engine/check-in';
import { defineUnit } from './unit';

const practice = (problem: AddSameProblem, support: 'guided' | 'independent' | 'paper', text?: string): AddSameStep => ({
	kind: 'practice',
	support,
	problem,
	text: text ?? questionOf(problem)
});

export function unitF6a(seed = 610): Unit<AddSameProblem, AddSameDemo> {
	const l1: Lesson<AddSameProblem, AddSameDemo> = {
		id: 'l1',
		title: 'Sumar con igual denominador',
		steps: [
			{
				kind: 'explore',
				text: 'Cuando dos fracciones tienen el mismo denominador, las partes son del mismo tamaño. Dejamos el denominador igual y sumamos los numeradores.',
				widget: { op: 'add', a: 2, b: 1, den: 5, visual: 'bar', caption: '2 + 1 = 3 partes de 5' }
			},
			practice(generateAddSame(seed + 1, { op: 'add', dens: [4, 5, 6], visual: 'bar' }), 'guided'),
			practice(generateAddSame(seed + 2, { op: 'add', dens: [5, 6, 8], visual: 'circle' }), 'guided'),
			practice(generateAddSame(seed + 3, { op: 'add', dens: [4, 6, 8, 10], visual: 'bar' }), 'independent'),
			practice(generateAddSame(seed + 4, { op: 'add', dens: [3, 5, 7, 9], visual: 'circle' }), 'independent')
		]
	};

	const l2: Lesson<AddSameProblem, AddSameDemo> = {
		id: 'l2',
		title: 'Restar con igual denominador',
		steps: [
			{
				kind: 'explore',
				text: 'Para restar fracciones con el mismo denominador, dejamos el denominador igual y restamos los numeradores. Los trozos tachados se quitan.',
				widget: { op: 'sub', a: 4, b: 1, den: 5, visual: 'bar', caption: '4 − 1 = 3 partes de 5' }
			},
			practice(generateAddSame(seed + 11, { op: 'sub', dens: [4, 5, 6], visual: 'bar' }), 'guided'),
			practice(generateAddSame(seed + 12, { op: 'sub', dens: [5, 6, 8], visual: 'circle' }), 'guided'),
			practice(generateAddSame(seed + 13, { op: 'sub', dens: [4, 6, 8, 10], visual: 'bar' }), 'independent'),
			practice(generateAddSame(seed + 14, { op: 'sub', dens: [3, 5, 7, 9], visual: 'circle' }), 'independent')
		]
	};

	const l3: Lesson<AddSameProblem, AddSameDemo> = {
		id: 'l3',
		title: 'Problemas con fracciones',
		steps: [
			practice(generateAddSame(seed + 21, { op: 'add', word: true, context: 'pizza', visual: 'circle' }), 'guided'),
			practice(generateAddSame(seed + 22, { op: 'sub', word: true, context: 'tarta', visual: 'circle' }), 'guided'),
			practice(generateAddSame(seed + 23, { op: 'add', word: true, context: 'chocolate', visual: 'bar' }), 'independent'),
			practice(generateAddSame(seed + 24, { op: 'sub', word: true, context: 'pan', visual: 'bar' }), 'independent'),
			practice(generateAddSame(seed + 25, { op: 'add', word: true, context: 'agua', visual: 'bar' }), 'independent')
		]
	};

	const l4: Lesson<AddSameProblem, AddSameDemo> = {
		id: 'l4',
		title: 'Práctica y cuaderno',
		steps: [
			practice(generateAddSame(seed + 31, { op: 'add', dens: [5, 6, 7, 8], visual: 'bar' }), 'independent'),
			practice(generateAddSame(seed + 32, { op: 'sub', dens: [5, 6, 8, 9], visual: 'circle' }), 'independent'),
			practice(
				generateAddSame(seed + 33, { op: 'add', dens: [6, 8, 10], visual: 'bar' }),
				'paper',
				'En tu cuaderno: dibuja la barra, pinta las dos fracciones y escribe la suma.'
			),
			practice(
				generateAddSame(seed + 34, { op: 'sub', dens: [6, 7, 8], visual: 'circle' }),
				'paper',
				'En tu cuaderno: dibuja el círculo, tacha la parte que quitas y escribe el resultado.'
			)
		]
	};

	return {
		id: 'f6a',
		title: 'Sumar y restar fracciones con igual denominador',
		lessons: [l1, l2, l3, l4]
	};
}

export function checkInF6a(seed = 6600): AddSameProblem[] {
	const generators: Array<(s: number) => AddSameProblem> = [
		(s) => generateAddSame(s, { op: 'add', dens: [4, 5, 6], visual: 'bar' }),
		(s) => generateAddSame(s, { op: 'sub', dens: [4, 5, 6], visual: 'bar' }),
		(s) => generateAddSame(s, { op: 'add', dens: [5, 7, 8], visual: 'circle' }),
		(s) => generateAddSame(s, { op: 'sub', dens: [5, 7, 8], visual: 'circle' }),
		(s) => generateAddSame(s, { op: 'add', word: true, context: 'pizza', visual: 'circle' }),
		(s) => generateAddSame(s, { op: 'sub', word: true, context: 'chocolate', visual: 'bar' }),
		(s) => generateAddSame(s, { op: 'add', dens: [6, 8, 9, 10], visual: 'bar' }),
		(s) => generateAddSame(s, { op: 'sub', dens: [6, 8, 9, 10], visual: 'circle' })
	];
	return checkInProblems(
		fractionAddSame,
		(s, i) => generators[i % generators.length](s),
		seed,
		8
	);
}

export const f6a = defineUnit({
	activity: fractionAddSame,
	unit: unitF6a,
	checkIn: checkInF6a
});
