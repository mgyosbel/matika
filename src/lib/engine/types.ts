/** How much the app helps on a Practice Step: guided prompts each mark, independent leaves marks optional, paper is solved in the notebook. */
export type Support = 'guided' | 'independent' | 'paper';

/** P is the Activity's problem, D its demo Widget data. An Explore Step without a widget shows only its text. */
export type Step<P = unknown, D = unknown> =
	| { kind: 'explore'; text: string; widget?: D }
	| { kind: 'practice'; text: string; problem: P; support: Support };

export type Lesson<P = unknown, D = unknown> = { id: string; title: string; steps: Step<P, D>[] };

export type Unit<P = unknown, D = unknown> = { id: string; title: string; lessons: Lesson<P, D>[] };

/** A Diagnosed mistake id, scoped to an Activity (see Activity.mistakes) and validated by the Activity registry. */
export type DiagnosedMistake = string;

export type Feedback =
	| { kind: 'correct' }
	/** Asks for the next written step before checking the answer; does not spend an attempt. */
	| { kind: 'prompt'; text: string }
	| { kind: 'hint'; mistake: DiagnosedMistake; text: string }
	| { kind: 'worked'; text: string };

/** What the Learner has done on a Practice Step: the answer plus the Activity's own written work (W). */
export type Work<W> = { support: Support; work: W };

/**
 * One problem kind (subtraction in columns, what number comes next…): everything the generic engine
 * needs to teach, grade and check it. Pure: its Widgets live in an ActivityView with the same id.
 * P = problem, D = demo Widget data, W = written work on a Practice Step (marks; `null` if none).
 */
export type Activity<P, D = undefined, W = null> = {
	id: string;
	/** Every Diagnosed mistake this Activity can report; ids must be unique across Activities. */
	mistakes: readonly DiagnosedMistake[];
	initialWork(): W;
	/** Identifies a problem, so a Check-in avoids repeats. */
	key(problem: P): string;
	isCorrect(problem: P, answer: number): boolean;
	/** A wrong answer's Diagnosed mistake. */
	diagnose(problem: P, attempt: Work<W> & { answer: number }): DiagnosedMistake;
	hint(problem: P, mistake: DiagnosedMistake, support: Support): string;
	worked(problem: P): string;
	/** A missing or wrong written step that must be fixed before the answer is checked (Guided). */
	prompt?(problem: P, work: Work<W>): string | null;
	/** The standing instruction for the next written step, shown while no Feedback is up. */
	guide?(problem: P, work: Work<W>): string | null;
	/** True when the demo must be played through before Continue. */
	demoNeedsDone?(widget: D): boolean;
	/** The concrete Refuerzo Step after repeated Worked explanations, or null when there is none for this problem. */
	refuerzo?(problem: P): Step<P, D> | null;
	/** The Check-in instruction, read aloud and shown above each problem. */
	checkInText: string;
};

/** Any Activity, its types erased; members are methods, so every Activity<P, D, W> widens to this. */
export type AnyActivity = Activity<unknown, unknown, unknown>;

/** A graded Practice Step answer as reported by the LessonRunner; `step` indexes lesson.steps. */
export type AttemptResult = { step: number; answer: number; correct: boolean; mistake: DiagnosedMistake | null };
