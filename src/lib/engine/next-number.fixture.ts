import type { Activity } from './types';

/**
 * Test fixture only, not shipped content: a second, minimal Activity ("what number comes next?")
 * that proves the engine is generic. No written work, no demo Widget.
 */
export type NextNumberProblem = { from: number };

export const nextNumber: Activity<NextNumberProblem> = {
	id: 'next-number',
	mistakes: ['went-back', 'next-unknown'],
	initialWork: () => null,
	key: (p) => String(p.from),
	isCorrect: (p, answer) => answer === p.from + 1,
	diagnose: (p, { answer }) => (answer === p.from - 1 ? 'went-back' : 'next-unknown'),
	hint: (_p, mistake) => (mistake === 'went-back' ? 'Ese va antes. ¿Cuál va después?' : 'Cuenta uno más.'),
	worked: (p) => `Después del ${p.from} viene el ${p.from + 1}.`,
	checkInText: '¿Qué número va después?'
};
