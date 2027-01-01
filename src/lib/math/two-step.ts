import { apply, diagnoseColumn, type ColumnOp } from './column';
import type { BarModel, Cell, ProblemsMistake } from './problems';
import { between, rng } from './random';

/**
 * Two-step word problems with two linked bar models (S10). A story gives three numbers a, b and c: step 1
 * works out m = a ∘ b, step 2 the answer m ∘ c. Every number, m and the answer stay from 2 to 99. Additions
 * may carry (S5) and subtractions may regroup (S6, within S7a), but nothing goes past two digits.
 */

/**
 * The two steps of each story, named by what happens. join, separate: as in S9. compare: how many more m
 * is than c. less: a is b less than the other, so the other is a + b (the «menos» trap). more: b more than a.
 */
export const TWO_STEP_TYPES = [
	'join-separate',
	'separate-join',
	'separate-separate',
	'join-compare',
	'separate-compare',
	'less-separate',
	'more-join'
] as const;
export type TwoStepType = (typeof TWO_STEP_TYPES)[number];

export type TwoStep = { type: TwoStepType; a: number; b: number; c: number };

const OPS: Record<TwoStepType, [ColumnOp, ColumnOp]> = {
	'join-separate': ['+', '-'],
	'separate-join': ['-', '+'],
	'separate-separate': ['-', '-'],
	'join-compare': ['+', '-'],
	'separate-compare': ['-', '-'],
	'less-separate': ['+', '-'],
	'more-join': ['+', '+']
};

export const twoStepOps = (t: TwoStepType) => OPS[t];
/** The result of step 1. */
export const midOf = (s: TwoStep) => apply(OPS[s.type][0], s.a, s.b);
export const twoStepAnswer = (s: TwoStep) => apply(OPS[s.type][1], midOf(s), s.c);

type Context = {
	statement: (a: number, b: number, c: number) => string;
	/** What the story asks, at the end. */
	question: string;
	/** The hidden question: what step 1 finds. */
	hidden: string;
	/** A question the story already answers. */
	known: string;
	/** The sentences around the result of step 1 and the answer. */
	midFrame: [string, string];
	frame: [string, string];
	/** Why each step adds or subtracts, in words, never referring to a picture. */
	why: [(a: number, b: number) => string, (m: number, c: number) => string];
	/** Names of the bars of a comparison step: the longer first. */
	names?: [string, string];
};

/** One story per type, set in Spain. No money. Every number is at least 2, so plurals. */
export const TWO_STEP_STORIES: Record<TwoStepType, Context> = {
	'join-separate': {
		statement: (a, b, c) => `Lucía tiene ${a} cromos. Su abuela le regala ${b} cromos. Después, Lucía le da ${c} cromos a su amigo Dani.`,
		question: '¿Cuántos cromos tiene Lucía al final?',
		hidden: '¿Cuántos cromos tiene Lucía después del regalo de su abuela?',
		known: '¿Cuántos cromos tenía Lucía al principio?',
		midFrame: ['Después del regalo, Lucía tiene', 'cromos.'],
		frame: ['Al final, Lucía tiene', 'cromos.'],
		why: [
			(a, b) => `Su abuela le regala ${b}: Lucía tiene más de ${a}, así que sumamos`,
			(m, c) => `Le da ${c} a Dani: le quedan menos de ${m}, así que restamos`
		]
	},
	'separate-join': {
		statement: (a, b, c) => `En el autobús van ${a} niños. En la primera parada bajan ${b} niños y en la segunda suben ${c} niños.`,
		question: '¿Cuántos niños van al final en el autobús?',
		hidden: '¿Cuántos niños van en el autobús después de la primera parada?',
		known: '¿Cuántos niños iban al principio?',
		midFrame: ['Después de la primera parada van', 'niños.'],
		frame: ['Al final van', 'niños en el autobús.'],
		why: [(a, b) => `Bajan ${b}: van menos de ${a}, así que restamos`, (m, c) => `Suben ${c}: van más de ${m}, así que sumamos`]
	},
	'separate-separate': {
		statement: (a, b, c) => `Hugo tiene ${a} canicas. Pierde ${b} canicas en el recreo y le regala ${c} canicas a su hermana.`,
		question: '¿Cuántas canicas le quedan a Hugo?',
		hidden: '¿Cuántas canicas tiene Hugo después del recreo?',
		known: '¿Cuántas canicas tenía Hugo al principio?',
		midFrame: ['Después del recreo, Hugo tiene', 'canicas.'],
		frame: ['A Hugo le quedan', 'canicas.'],
		why: [(a, b) => `Pierde ${b}: le quedan menos de ${a}, así que restamos`, (m, c) => `Regala ${c}: le quedan menos de ${m}, así que restamos`]
	},
	'join-compare': {
		statement: (a, b, c) => `Pablo marca ${a} goles en el primer partido y ${b} goles en el segundo. Sara marca ${c} goles en los dos partidos.`,
		question: '¿Cuántos goles más que Sara marca Pablo?',
		hidden: '¿Cuántos goles marca Pablo en los dos partidos?',
		known: '¿Cuántos goles marca Sara?',
		midFrame: ['En los dos partidos, Pablo marca', 'goles.'],
		frame: ['Pablo marca', 'goles más que Sara.'],
		why: [
			(a, b) => `Juntamos los goles de los dos partidos, ${a} y ${b}, así que sumamos`,
			(m, c) => `Comparamos ${m} y ${c}: los goles de más son la diferencia, así que restamos`
		],
		names: ['Pablo', 'Sara']
	},
	'separate-compare': {
		statement: (a, b, c) => `En el parque hay ${a} palomas y salen volando ${b} palomas. En la plaza hay ${c} palomas.`,
		question: '¿Cuántas palomas más hay ahora en el parque que en la plaza?',
		hidden: '¿Cuántas palomas quedan en el parque?',
		known: '¿Cuántas palomas hay en la plaza?',
		midFrame: ['En el parque quedan', 'palomas.'],
		frame: ['En el parque hay', 'palomas más que en la plaza.'],
		why: [
			(a, b) => `Salen volando ${b}: quedan menos de ${a}, así que restamos`,
			(m, c) => `Comparamos ${m} y ${c}: las palomas de más son la diferencia, así que restamos`
		],
		names: ['parque', 'plaza']
	},
	'less-separate': {
		statement: (a, b, c) => `Rocío hace ${a} pulseras, ${b} pulseras menos que Mario. Mario regala ${c} pulseras a sus amigas.`,
		question: '¿Cuántas pulseras le quedan a Mario?',
		hidden: '¿Cuántas pulseras hace Mario?',
		known: '¿Cuántas pulseras hace Rocío?',
		midFrame: ['Mario hace', 'pulseras.'],
		frame: ['A Mario le quedan', 'pulseras.'],
		why: [
			(a, b) => `Rocío hace ${b} menos que Mario, así que Mario hace ${b} más que Rocío: más de ${a}, así que sumamos`,
			(m, c) => `Mario regala ${c}: le quedan menos de ${m}, así que restamos`
		],
		names: ['Mario', 'Rocío']
	},
	'more-join': {
		statement: (a, b, c) => `Leo tiene ${a} pegatinas. Su hermana Carla tiene ${b} pegatinas más que él. Su tía le regala ${c} pegatinas a Carla.`,
		question: '¿Cuántas pegatinas tiene Carla al final?',
		hidden: '¿Cuántas pegatinas tiene Carla antes del regalo de su tía?',
		known: '¿Cuántas pegatinas tiene Leo?',
		midFrame: ['Antes del regalo, Carla tiene', 'pegatinas.'],
		frame: ['Al final, Carla tiene', 'pegatinas.'],
		why: [(a, b) => `Carla tiene ${b} más que Leo: más de ${a}, así que sumamos`, (m, c) => `Su tía le regala ${c}: Carla tiene más de ${m}, así que sumamos`],
		names: ['Carla', 'Leo']
	}
};

/**
 * The texts of a two-step story. `trap`: the step (1 or 2) whose words point the wrong way: «menos» in an
 * addition, or «más» in the question of a subtraction; null if none.
 */
export function twoStepParts(s: TwoStep) {
	const c = TWO_STEP_STORIES[s.type];
	const [o1, o2] = OPS[s.type];
	const m = midOf(s);
	const trap = o1 === '+' && /\bmenos\b/.test(c.statement(s.a, s.b, s.c)) ? 1 : o2 === '-' && /\bmás\b/.test(c.question) ? 2 : null;
	return {
		statement: c.statement(s.a, s.b, s.c),
		question: c.question,
		hidden: c.hidden,
		known: c.known,
		midFrame: c.midFrame,
		frame: c.frame,
		why: [c.why[0](s.a, s.b), c.why[1](m, s.c)] as [string, string],
		trap: trap as 1 | 2 | null
	};
}

export const twoStepText = (s: TwoStep) => {
	const t = twoStepParts(s);
	return `${t.statement} ${t.question}`;
};

export const midSentence = (s: TwoStep) => {
	const [p, q] = TWO_STEP_STORIES[s.type].midFrame;
	return `${p} ${midOf(s)} ${q}`;
};

export const twoStepSentence = (s: TwoStep) => {
	const [p, q] = TWO_STEP_STORIES[s.type].frame;
	return `${p} ${twoStepAnswer(s)} ${q}`;
};

const flip = (o: ColumnOp): ColumnOp => (o === '+' ? '-' : '+');

/** The answers each two-step mistake gives, in the order diagnoseTwoStep checks them. */
function mistakeAnswers(s: TwoStep) {
	const [o1, o2] = OPS[s.type];
	const m = midOf(s);
	return {
		stepOne: m,
		/** Only when it is a number a child could give: 2 or more. */
		wrongNumber: [apply(o2, s.a, s.c), apply(o2, s.b, s.c)].filter((n) => n >= 2),
		flip1: apply(o2, apply(flip(o1), s.a, s.b), s.c),
		flip2: apply(flip(o2), m, s.c)
	};
}

/**
 * Draws a, b and c for a story: everything from 2 to 99, and each mistake giving a different number, which is
 * neither the answer nor one of the story's numbers, so every wrong answer has one reading.
 */
export function generateTwoStep(seed: number, type: TwoStepType): TwoStep {
	const r = rng(seed);
	const [o1, o2] = OPS[type];
	const draw = () => (r() < 0.3 ? between(r, 2, 9) : between(r, 11, 60));
	for (;;) {
		const a = o1 === '+' ? between(r, 12, 70) : between(r, 30, 98);
		const b = draw();
		const c = draw();
		const s: TwoStep = { type, a, b, c };
		const m = midOf(s);
		const ans = twoStepAnswer(s);
		const nums = [a, b, c, m, ans];
		if (nums.some((n) => n < 2 || n > 99) || new Set(nums).size < 5) continue;
		if (o1 === '-' && a - b < 2) continue;
		if (o2 === '-' && m - c < 2) continue;
		const w = mistakeAnswers(s);
		const cands = [w.stepOne, ...w.wrongNumber, w.flip1, w.flip2, a, b, c];
		if (new Set(cands).size < cands.length || cands.includes(ans)) continue;
		return s;
	}
}

const cell = (role: Cell['role'], value: number): Cell => ({ role, value });

/** The bar model of one step: `l` and `r` the numbers it starts from, `res` its result. */
function stepModel(kind: 'join' | 'separate' | 'compare' | 'less' | 'more', l: Cell, r: Cell, res: Cell, names: [string, string]): BarModel {
	switch (kind) {
		case 'join':
			return { kind: 'ppw', whole: res, parts: [l, r] };
		case 'separate':
			return { kind: 'ppw', whole: l, parts: [r, res] };
		case 'compare':
			return {
				kind: 'compare',
				rows: [
					{ name: names[0], cell: l },
					{ name: names[1], cell: r }
				],
				diff: res
			};
		case 'less':
		case 'more':
			// The other has r more than l: the longer bar is the result.
			return {
				kind: 'compare',
				rows: [
					{ name: names[0], cell: res },
					{ name: names[1], cell: l }
				],
				diff: r
			};
	}
}

/**
 * The two linked bar models of a story: step 1 finds m (role m) from a and b; step 2 starts from m and c and
 * finds the answer (role q). Both are true, and m is the same number in both.
 */
export function twoStepModels(s: TwoStep): [BarModel, BarModel] {
	const [k1, k2] = s.type.split('-') as ['join' | 'separate' | 'less' | 'more', 'join' | 'separate' | 'compare'];
	const names = TWO_STEP_STORIES[s.type].names ?? ['', ''];
	const m = midOf(s);
	return [stepModel(k1, cell('x', s.a), cell('y', s.b), cell('m', m), names), stepModel(k2, cell('m', m), cell('z', s.c), cell('q', twoStepAnswer(s)), names)];
}

/** A wrong answer to a two-step story. */
export function diagnoseTwoStep(s: TwoStep, answer: number): ProblemsMistake {
	const w = mistakeAnswers(s);
	const { trap } = twoStepParts(s);
	if (answer === w.stepOne) return 'problems:step-one-only';
	if (w.wrongNumber.includes(answer)) return 'problems:wrong-number';
	if (answer === w.flip1) return trap === 1 ? 'problems:keyword-trap' : 'problems:wrong-op-step';
	if (answer === w.flip2) return trap === 2 ? 'problems:keyword-trap' : 'problems:wrong-op-step';
	if (answer === s.a || answer === s.b || answer === s.c) return 'problems:answered-part';
	const [, o2] = OPS[s.type];
	if (diagnoseColumn({ type: 'column', op: o2, a: midOf(s), b: s.c }, answer) !== 'column:unknown') return 'problems:calculation';
	return 'problems:unknown';
}
