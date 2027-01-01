import { apply, diagnoseColumn, needsRegrouping, type ColumnOp } from './column';
import { between, rng } from './random';

/**
 * One-step word problems with a bar model (S9 Problemas). Every story gives two numbers x > y and asks for
 * a third, x + y or x − y, within S4's range (no Regrouping). The bar model is either part–part–whole
 * (a whole bar over its two parts) or comparison (a longer bar over a shorter one plus the difference).
 * Two-step stories (S10) live in two-step.ts and reuse the bar models and mistakes here; a story with
 * other operations (X12) will need its own story and bar-model types.
 */

/**
 * join: x and y are joined (x + y). separate: x, and y go away (x − y). part: x is the total and y one part
 * (x − y). compare: how many more x has than y (x − y). more: y more than x (x + y). less: y less than x (x − y).
 */
export const STORY_TYPES = ['join', 'separate', 'part', 'compare', 'more', 'less'] as const;
export type StoryType = (typeof STORY_TYPES)[number];

/** A story: its type, which of its contexts (STORIES[type][ctx]), and its two numbers, x > y. */
export type Story = { type: StoryType; ctx: number; x: number; y: number };

export const opOf = (t: StoryType): ColumnOp => (t === 'join' || t === 'more' ? '+' : '-');
export const answerOfStory = (s: Story) => apply(opOf(s.type), s.x, s.y);

/**
 * A label of the bar model, with the value it stands for: a story number (x, y, or z, the third number of a
 * two-step story), the unknown (q), or the result of step 1 of a two-step story (m).
 */
export type Cell = { role: 'x' | 'y' | 'z' | 'q' | 'm'; value: number };

export type BarModel =
	/** Part–part–whole: the whole bar on top, its two parts below, lined up. */
	| { kind: 'ppw'; whole: Cell; parts: [Cell, Cell] }
	/** Comparison: the longer bar on top, the shorter below with the difference after it; each row named. */
	| { kind: 'compare'; rows: [{ name: string; cell: Cell }, { name: string; cell: Cell }]; diff: Cell };

type Context = {
	/** What the story says, with x and y and no question. */
	statement: (x: number, y: number) => string;
	question: string;
	/** Questions the story already answers: about x, then about y. */
	known: [string, string];
	/** The answer sentence, around the answer box. */
	frame: [string, string];
	/** Compare stories: the names of the two bars, the one with x first. */
	names?: [string, string];
};

/** Word problems set in Spain, two contexts per type. No money. Every number is at least 2, so plurals. */
export const STORIES: Record<StoryType, Context[]> = {
	join: [
		{
			statement: (x, y) => `Lucía tiene ${x} cromos. Su abuela le regala ${y} cromos.`,
			question: '¿Cuántos cromos tiene Lucía ahora?',
			known: ['¿Cuántos cromos tenía Lucía al principio?', '¿Cuántos cromos le regala su abuela?'],
			frame: ['Ahora Lucía tiene', 'cromos.']
		},
		{
			statement: (x, y) => `En el autobús van ${x} niños. En la parada suben ${y} niños.`,
			question: '¿Cuántos niños van ahora en el autobús?',
			known: ['¿Cuántos niños iban al principio?', '¿Cuántos niños suben en la parada?'],
			frame: ['Ahora van', 'niños en el autobús.']
		}
	],
	separate: [
		{
			statement: (x, y) => `En el árbol de la plaza hay ${x} gorriones. Salen volando ${y} gorriones.`,
			question: '¿Cuántos gorriones quedan en el árbol?',
			known: ['¿Cuántos gorriones había al principio?', '¿Cuántos gorriones salen volando?'],
			frame: ['Quedan', 'gorriones en el árbol.']
		},
		{
			statement: (x, y) => `Hugo tiene ${x} canicas. Pierde ${y} canicas en el recreo.`,
			question: '¿Cuántas canicas le quedan a Hugo?',
			known: ['¿Cuántas canicas tenía Hugo al principio?', '¿Cuántas canicas pierde Hugo?'],
			frame: ['A Hugo le quedan', 'canicas.']
		}
	],
	part: [
		{
			statement: (x, y) => `Marta lee un libro de ${x} páginas. Ya ha leído ${y} páginas.`,
			question: '¿Cuántas páginas le faltan por leer?',
			known: ['¿Cuántas páginas tiene el libro?', '¿Cuántas páginas ha leído ya?'],
			frame: ['A Marta le faltan', 'páginas.']
		},
		{
			statement: (x, y) => `Para la fiesta de la clase hacen falta ${x} vasos. En la mesa ya hay ${y} vasos.`,
			question: '¿Cuántos vasos más hay que poner?',
			known: ['¿Cuántos vasos hacen falta para la fiesta?', '¿Cuántos vasos hay ya en la mesa?'],
			frame: ['Hay que poner', 'vasos más.']
		}
	],
	compare: [
		{
			statement: (x, y) => `Pablo ha marcado ${x} goles y Sara ha marcado ${y} goles.`,
			question: '¿Cuántos goles más que Sara ha marcado Pablo?',
			known: ['¿Cuántos goles ha marcado Pablo?', '¿Cuántos goles ha marcado Sara?'],
			frame: ['Pablo ha marcado', 'goles más que Sara.'],
			names: ['Pablo', 'Sara']
		},
		{
			statement: (x, y) => `En el recreo, Nerea salta a la comba ${x} veces y Álex salta ${y} veces.`,
			question: '¿Cuántas veces más que Álex salta Nerea?',
			known: ['¿Cuántas veces salta Nerea?', '¿Cuántas veces salta Álex?'],
			frame: ['Nerea salta', 'veces más que Álex.'],
			names: ['Nerea', 'Álex']
		}
	],
	more: [
		{
			statement: (x, y) => `Leo tiene ${x} pegatinas. Su hermana Carla tiene ${y} pegatinas más que él.`,
			question: '¿Cuántas pegatinas tiene Carla?',
			known: ['¿Cuántas pegatinas tiene Leo?', '¿Cuántas pegatinas más que Leo tiene Carla?'],
			frame: ['Carla tiene', 'pegatinas.'],
			names: ['Leo', 'Carla']
		},
		{
			statement: (x, y) => `El lunes, Iker lee ${x} páginas. El martes lee ${y} páginas más que el lunes.`,
			question: '¿Cuántas páginas lee Iker el martes?',
			known: ['¿Cuántas páginas lee Iker el lunes?', '¿Cuántas páginas más que el lunes lee el martes?'],
			frame: ['El martes lee', 'páginas.'],
			names: ['lunes', 'martes']
		}
	],
	less: [
		{
			statement: (x, y) => `En el parque hay ${x} palomas. En la plaza hay ${y} palomas menos que en el parque.`,
			question: '¿Cuántas palomas hay en la plaza?',
			known: ['¿Cuántas palomas hay en el parque?', '¿Cuántas palomas menos que en el parque hay en la plaza?'],
			frame: ['En la plaza hay', 'palomas.'],
			names: ['parque', 'plaza']
		},
		{
			statement: (x, y) => `Rocío hace ${x} pulseras. Mario hace ${y} pulseras menos que ella.`,
			question: '¿Cuántas pulseras hace Mario?',
			known: ['¿Cuántas pulseras hace Rocío?', '¿Cuántas pulseras menos que Rocío hace Mario?'],
			frame: ['Mario hace', 'pulseras.'],
			names: ['Rocío', 'Mario']
		}
	]
};

/** The texts of a story. `trap`: the question says «más» but the story is a subtraction. */
export function storyParts(s: Story) {
	const c = STORIES[s.type][s.ctx];
	return {
		statement: c.statement(s.x, s.y),
		question: c.question,
		known: c.known,
		frame: c.frame,
		names: c.names,
		trap: opOf(s.type) === '-' && /\bmás\b/.test(c.question)
	};
}

/** The whole story, question included. */
export const storyText = (s: Story) => {
	const t = storyParts(s);
	return `${t.statement} ${t.question}`;
};

/** The answer sentence, filled in. */
export const answerSentence = (s: Story) => {
	const [a, b] = storyParts(s).frame;
	return `${a} ${answerOfStory(s)} ${b}`;
};

/** Draws x > y, at least 2 apart, both and the answer from 2 to 99, no Regrouping. */
export function generateStory(seed: number, type: StoryType, ctx?: number): Story {
	const r = rng(seed);
	const op = opOf(type);
	const c = ctx ?? between(r, 0, STORIES[type].length - 1);
	for (;;) {
		const x = op === '+' ? between(r, 12, 87) : between(r, 14, 98);
		const y = r() < 0.3 ? between(r, 2, 9) : between(r, 11, 88);
		const ans = apply(op, x, y);
		if (x - y >= 2 && ans >= 2 && ans <= 99 && !needsRegrouping(op, x, y)) return { type, ctx: c, x, y };
	}
}

const X = (s: Story): Cell => ({ role: 'x', value: s.x });
const Y = (s: Story): Cell => ({ role: 'y', value: s.y });
const Q = (value: number): Cell => ({ role: 'q', value });

/**
 * The story's bar model (`right`), or the model of the opposite operation with the same numbers (`wrong`),
 * which is true in itself but solves to a different answer, so it never fits the story too.
 */
export function barModel(s: Story, which: 'right' | 'wrong'): BarModel {
	const { x, y } = s;
	const [a, b] = STORIES[s.type][s.ctx].names ?? ['', ''];
	const right = which === 'right';
	switch (s.type) {
		case 'join':
			return right ? { kind: 'ppw', whole: Q(x + y), parts: [X(s), Y(s)] } : { kind: 'ppw', whole: X(s), parts: [Y(s), Q(x - y)] };
		case 'separate':
		case 'part':
			return right ? { kind: 'ppw', whole: X(s), parts: [Y(s), Q(x - y)] } : { kind: 'ppw', whole: Q(x + y), parts: [X(s), Y(s)] };
		case 'compare':
			return right
				? {
						kind: 'compare',
						rows: [
							{ name: a, cell: X(s) },
							{ name: b, cell: Y(s) }
						],
						diff: Q(x - y)
					}
				: { kind: 'ppw', whole: Q(x + y), parts: [X(s), Y(s)] };
		case 'more':
			// Right: b has y more than a. Wrong: b has y less than a.
			return right
				? {
						kind: 'compare',
						rows: [
							{ name: b, cell: Q(x + y) },
							{ name: a, cell: X(s) }
						],
						diff: Y(s)
					}
				: {
						kind: 'compare',
						rows: [
							{ name: a, cell: X(s) },
							{ name: b, cell: Q(x - y) }
						],
						diff: Y(s)
					};
		case 'less':
			return right
				? {
						kind: 'compare',
						rows: [
							{ name: a, cell: X(s) },
							{ name: b, cell: Q(x - y) }
						],
						diff: Y(s)
					}
				: {
						kind: 'compare',
						rows: [
							{ name: b, cell: Q(x + y) },
							{ name: a, cell: X(s) }
						],
						diff: Y(s)
					};
	}
}

/** Whole = part + part; longer = shorter + difference. */
export const isTrue = (m: BarModel) =>
	m.kind === 'ppw' ? m.whole.value === m.parts[0].value + m.parts[1].value : m.rows[0].cell.value === m.rows[1].cell.value + m.diff.value;

/** The value of the model's ?. */
export function solveModel(m: BarModel): number {
	const cells = m.kind === 'ppw' ? [m.whole, ...m.parts] : [m.rows[0].cell, m.rows[1].cell, m.diff];
	return cells.find((c) => c.role === 'q')!.value;
}

export const SOLVE_MISTAKES = [
	/** «más» in the question of a subtraction, so the numbers were added. */
	'problems:keyword-trap',
	/** Both numbers added where one is taken from the other. */
	'problems:added-all',
	/** Subtracted where the story adds. */
	'problems:wrong-op',
	/** Answered one of the story's numbers, a part, not what is asked. */
	'problems:answered-part',
	/** The right operation, worked out wrong. */
	'problems:calculation'
] as const;

export const PROBLEMS_MISTAKES = [
	...SOLVE_MISTAKES,
	/** Chose the bar model that does not tell the story. */
	'problems:wrong-model',
	/** Wrote the other story number on a bar label. */
	'problems:wrong-label',
	/** Chose a question the story already answers. */
	'problems:known-question',
	'problems:unknown',
	/** Two steps: answered the result of step 1, not the question. */
	'problems:step-one-only',
	/** Two steps: used a story number in step 2 instead of the result of step 1. */
	'problems:wrong-number',
	/** Two steps: added where the step takes away, or the other way round, in one step. */
	'problems:wrong-op-step',
	/** Two steps: chose the question at the end of the story, not the one to answer first. */
	'problems:final-first',
	/** Two steps, answered one at a time: the result of step 1 is wrong. */
	'problems:step-one-wrong'
] as const;

export type ProblemsMistake = (typeof PROBLEMS_MISTAKES)[number];

/** A wrong answer to a story. */
export function diagnoseSolve(s: Story, answer: number): ProblemsMistake {
	const op = opOf(s.type);
	if (answer === apply(op === '+' ? '-' : '+', s.x, s.y)) {
		if (op === '+') return 'problems:wrong-op';
		return storyParts(s).trap ? 'problems:keyword-trap' : 'problems:added-all';
	}
	if (answer === s.x || answer === s.y) return 'problems:answered-part';
	if (diagnoseColumn({ type: 'column', op, a: s.x, b: s.y }, answer) !== 'column:unknown') return 'problems:calculation';
	return 'problems:unknown';
}
