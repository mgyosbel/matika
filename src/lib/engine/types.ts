import type { MarksCheck, SubtractionMistake, SubtractionProblem } from '$lib/math/subtraction';

export type Widget =
	| { type: 'none' }
	| ({ type: 'blocks' } & SubtractionProblem)
	| ({ type: 'column-demo' } & SubtractionProblem);

/** How much the app helps on a Practice Step: guided prompts each mark, independent leaves marks optional, paper is solved in the notebook. */
export type Support = 'guided' | 'independent' | 'paper';

export type Step =
	| { kind: 'explore'; text: string; widget: Widget }
	| { kind: 'practice'; text: string; problem: SubtractionProblem; support: Support };

export type Lesson = { id: string; title: string; steps: Step[] };

export type Unit = { id: string; title: string; lessons: Lesson[] };

export type Feedback =
	| { kind: 'correct' }
	| { kind: 'marks'; check: Exclude<MarksCheck, 'ok'>; text: string }
	| { kind: 'hint'; mistake: DiagnosedMistake; text: string }
	| { kind: 'worked'; text: string };

/** A Diagnosed mistake, as named in hints and the Attempt log. */
export type DiagnosedMistake = Exclude<SubtractionMistake, 'correct'> | 'wrong-reduced';

export const DIAGNOSED_MISTAKES = [
	'smaller-from-larger',
	'forgot-to-reduce',
	'unknown',
	'wrong-reduced'
] as const satisfies readonly DiagnosedMistake[];

/** A graded Practice Step answer as reported by the LessonRunner; `step` indexes lesson.steps. */
export type AttemptResult = { step: number; answer: number; correct: boolean; mistake: DiagnosedMistake | null };
