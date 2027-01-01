import { between, rng } from './random';

/**
 * Word problems that multiply or divide, with bar models (X12). Numbers stay within the tables (factors 2 to 9,
 * the «la mitad» of a number up to 20) and every number, result of step 1 and answer from 2 to 99. Division is
 * always exact: X6 is not a Prerequisite of X12.
 *
 * One step: groups (a grupos de b: a × b), share (reparto: a entre b, a : b), group (agrupamiento: a en grupos
 * de b, a : b), times («el doble», «el triple», «4 veces»: b × a, b groups of a as in GLOSSARY's Equal groups) and
 * half («la mitad»: a : 2). Two steps mix one step of + or − with one of × or :.
 */
export type MulDivOp = '+' | '-' | '×' | ':';
export const OP_SIGN: Record<MulDivOp, string> = { '+': '+', '-': '−', '×': '×', ':': ':' };
/** The options of an operation Step, always all four in this order. */
export const OP_OPTIONS: MulDivOp[] = ['+', '-', '×', ':'];

export function applyOp(op: MulDivOp, x: number, y: number): number | null {
	switch (op) {
		case '+':
			return x + y;
		case '-':
			return x - y >= 0 ? x - y : null;
		case '×':
			return x * y;
		case ':':
			return y !== 0 && x % y === 0 ? x / y : null;
	}
}

export const MULDIV_TYPES = ['groups', 'share', 'group', 'times', 'half'] as const;
export type MulDivType = (typeof MULDIV_TYPES)[number];

/** A one-step story. half: b is always 2. */
export type MulDivStory = { type: MulDivType; ctx: number; a: number; b: number };

export const opOfType = (t: MulDivType): MulDivOp => (t === 'groups' || t === 'times' ? '×' : ':');
/** The calculation in the order it is written: times is b × a (b veces a), the rest a ∘ b. */
export const operands = (s: MulDivStory): [number, number] => (s.type === 'times' ? [s.b, s.a] : [s.a, s.b]);
export const answerOfMulDiv = (s: MulDivStory) => applyOp(opOfType(s.type), ...operands(s))!;
export const calcText = (s: MulDivStory) => {
	const [x, y] = operands(s);
	return `${x} ${OP_SIGN[opOfType(s.type)]} ${y}`;
};

/** «el doble de», «el triple de», «4 veces». Never «3 veces más», which Spanish reads both ways. */
export const timesWord = (k: number) => (k === 2 ? 'el doble' : k === 3 ? 'el triple' : `${k} veces`);

type Context = {
	statement: (a: number, b: number) => string;
	question: string;
	frame: [string, string];
	/** Comparison stories: the bar names, the bigger first. */
	names?: [string, string];
};

/** «el triple de cromos que Luis», «4 veces los cromos de Luis». */
const timesPhrase = (k: number, many: string, fem: boolean, than: string, of: string) =>
	k <= 3 ? `${timesWord(k)} de ${many} que ${than}` : `${k} veces ${fem ? 'las' : 'los'} ${many} ${of}`;

export const MULDIV_STORIES: Record<MulDivType, Context[]> = {
	groups: [
		{
			statement: (a, b) => `Marta compra ${a} sobres de cromos. En cada sobre hay ${b} cromos.`,
			question: '¿Cuántos cromos compra Marta?',
			frame: ['Marta compra', 'cromos.']
		},
		{
			statement: (a, b) => `En la clase hay ${a} mesas. En cada mesa se sientan ${b} niños.`,
			question: '¿Cuántos niños hay en la clase?',
			frame: ['En la clase hay', 'niños.']
		}
	],
	share: [
		{
			statement: (a, b) => `Pablo tiene ${a} canicas y las reparte entre sus ${b} amigos. Todos reciben las mismas.`,
			question: '¿Cuántas canicas le da a cada amigo?',
			frame: ['A cada amigo le da', 'canicas.']
		},
		{
			statement: (a, b) => `La maestra reparte ${a} lápices entre ${b} mesas. En cada mesa pone los mismos.`,
			question: '¿Cuántos lápices pone en cada mesa?',
			frame: ['En cada mesa pone', 'lápices.']
		}
	],
	group: [
		{
			statement: (a, b) => `En la granja hay ${a} huevos. Los guardan en cajas de ${b} huevos.`,
			question: '¿Cuántas cajas llenan?',
			frame: ['Llenan', 'cajas.']
		},
		{
			statement: (a, b) => `En el patio hay ${a} niños. Hacen equipos de ${b} niños.`,
			question: '¿Cuántos equipos hacen?',
			frame: ['Hacen', 'equipos.']
		}
	],
	times: [
		{
			statement: (a, b) => `Luis tiene ${a} cromos. Ana tiene ${timesPhrase(b, 'cromos', false, 'Luis', 'de Luis')}.`,
			question: '¿Cuántos cromos tiene Ana?',
			frame: ['Ana tiene', 'cromos.'],
			names: ['Ana', 'Luis']
		},
		{
			statement: (a, b) => `El lunes, Iker lee ${a} páginas. El martes lee ${timesPhrase(b, 'páginas', true, 'el lunes', 'del lunes')}.`,
			question: '¿Cuántas páginas lee Iker el martes?',
			frame: ['El martes lee', 'páginas.'],
			names: ['martes', 'lunes']
		}
	],
	half: [
		{
			statement: (a) => `Ana tiene ${a} pegatinas. Luis tiene la mitad de pegatinas que Ana.`,
			question: '¿Cuántas pegatinas tiene Luis?',
			frame: ['Luis tiene', 'pegatinas.'],
			names: ['Ana', 'Luis']
		},
		{
			statement: (a) => `En el parque hay ${a} palomas. En la plaza hay la mitad de palomas que en el parque.`,
			question: '¿Cuántas palomas hay en la plaza?',
			frame: ['En la plaza hay', 'palomas.'],
			names: ['parque', 'plaza']
		}
	]
};

export function mulDivParts(s: MulDivStory) {
	const c = MULDIV_STORIES[s.type][s.ctx];
	return { statement: c.statement(s.a, s.b), question: c.question, frame: c.frame, names: c.names };
}
export const mulDivSentence = (s: MulDivStory) => {
	const [x, y] = mulDivParts(s).frame;
	return `${x} ${answerOfMulDiv(s)} ${y}`;
};

/**
 * Draws a story. groups: a, b from 2 to 9. share, group: quotient and divisor from 2 to 9, never equal, so the
 * divisor is never the answer. times: a from 2 to 9, b from 2 to 5 (or `times`), never 2 × 2 (= 2 + 2). half: a from 6 to 20.
 */
export function generateMulDiv(seed: number, type: MulDivType, ctx?: number, times?: number): MulDivStory {
	const r = rng(seed);
	const c = ctx ?? between(r, 0, MULDIV_STORIES[type].length - 1);
	for (;;) {
		switch (type) {
			case 'groups':
				return { type, ctx: c, a: between(r, 2, 9), b: between(r, 2, 9) };
			case 'share':
			case 'group': {
				const q = between(r, 2, 9);
				const b = between(r, 2, 9);
				if (q !== b) return { type, ctx: c, a: q * b, b };
				break;
			}
			case 'times': {
				const a = between(r, 2, 9);
				const b = times ?? between(r, 2, 5);
				if (a * b !== a + b) return { type, ctx: c, a, b };
				break;
			}
			case 'half':
				return { type, ctx: c, a: 2 * between(r, 3, 10), b: 2 };
		}
	}
}

/**
 * A bar segment: its true size, and what it shows. value: its number. q: the unknown. mid: the result of step 1
 * of a two-step story. none: nothing (a half, or the dashed rest of an agrupamiento).
 */
export type Seg = { value: number; show: 'value' | 'q' | 'mid' | 'none'; dashed?: boolean };
/** A bar: its name (comparison stories), its segments and, when it is split, the total written after it. */
export type Row = { name: string; segs: Seg[]; total?: Seg };
/** count: an agrupamiento's unknown, how many pieces of `of` fit, asked under the bars. */
export type MulDivModel = { rows: Row[]; count?: { of: number; seg: Seg } };

const v = (value: number): Seg => ({ value, show: 'value' });
const q = (value: number): Seg => ({ value, show: 'q' });
const repeat = (n: number, s: Seg) => Array.from({ length: n }, () => ({ ...s }));

/** The bar model of each kind of step: the numbers it shows, x ∘ y = r, and which of them is unknown. */
export function stepModel(kind: MulDivType | 'join' | 'separate', x: Seg, y: Seg, r: Seg, names: [string, string] = ['', '']): MulDivModel {
	switch (kind) {
		case 'join':
			return {
				rows: [
					{ name: '', segs: [r] },
					{ name: '', segs: [x, y] }
				]
			};
		case 'separate':
			return {
				rows: [
					{ name: '', segs: [x] },
					{ name: '', segs: [y, r] }
				]
			};
		case 'groups':
			return {
				rows: [
					{ name: '', segs: [r] },
					{ name: '', segs: repeat(x.value, y) }
				]
			};
		case 'share':
			return {
				rows: [
					{ name: '', segs: [x] },
					{ name: '', segs: repeat(y.value, r) }
				]
			};
		case 'group':
			return {
				rows: [
					{ name: '', segs: [x] },
					{ name: '', segs: [y, { value: x.value - y.value, show: 'none', dashed: true }] }
				],
				count: { of: y.value, seg: r }
			};
		case 'times':
			// x: the times (b), y: the smaller bar (a).
			return {
				rows: [
					{ name: names[0], segs: repeat(x.value, y), total: r },
					{ name: names[1], segs: [y] }
				]
			};
		case 'half':
			return {
				rows: [
					{ name: names[0], segs: repeat(2, { value: r.value, show: 'none' }), total: x },
					{ name: names[1], segs: [r] }
				]
			};
	}
}

export function mulDivModel(s: MulDivStory): MulDivModel {
	const [x, y] = operands(s);
	return stepModel(s.type, v(x), v(y), q(answerOfMulDiv(s)), mulDivParts(s).names);
}

/** The length of a bar. */
export const rowSum = (r: Row) => r.segs.reduce((t, s) => t + s.value, 0);

/** Every value the model asks for (its ?), once each: a reparto's parts are all the same ?. */
export function unknowns(m: MulDivModel): number[] {
	return [
		...new Set(
			[...m.rows.flatMap((r) => [...r.segs, ...(r.total ? [r.total] : [])]), ...(m.count ? [m.count.seg] : [])]
				.filter((s) => s.show === 'q')
				.map((s) => s.value)
		)
	];
}

export const MULDIV_SOLVE_MISTAKES = [
	/** «el triple», «4 veces» read as that many more: a + b. */
	'muldiv:veces-plus',
	/** Multiplied where the story divides, or divided where it multiplies. */
	'muldiv:swapped-op',
	/** Added the numbers where the story multiplies or divides. */
	'muldiv:added',
	/** Subtracted where the story multiplies or divides. */
	'muldiv:subtracted',
	/** A division answered with its divisor: the children, the box size, the 2 of «la mitad». Checked before subtracted (8 : 4 and 8 − 4). */
	'muldiv:divisor',
	/** Answered one of the story's numbers. */
	'muldiv:answered-number',
	/** The right operation, a wrong table fact (one group off). */
	'muldiv:table-fact'
] as const;

export const MULDIV_MISTAKES = [
	...MULDIV_SOLVE_MISTAKES,
	/** Two steps: answered the result of step 1. */
	'muldiv:step-one-only',
	/** Two steps: one of the steps used the wrong operation. */
	'muldiv:wrong-op-step',
	/** Two steps, answered one at a time: the result of step 1 is wrong. */
	'muldiv:step-one-wrong',
	'muldiv:unknown'
] as const;
export type MulDivMistake = (typeof MULDIV_MISTAKES)[number];

/** The operation a mistake stands for, on an operation Step: the opposite of × and :, or + or −. */
export function diagnoseOp(s: MulDivStory, op: MulDivOp): MulDivMistake {
	if (op === '+') return s.type === 'times' ? 'muldiv:veces-plus' : 'muldiv:added';
	if (op === '-') return 'muldiv:subtracted';
	return 'muldiv:swapped-op';
}

/** A wrong answer to a one-step story, in the order of MULDIV_SOLVE_MISTAKES. */
export function diagnoseMulDiv(s: MulDivStory, answer: number): MulDivMistake {
	const { a, b } = s;
	const op = opOfType(s.type);
	const right = answerOfMulDiv(s);
	if (s.type === 'times' && answer === a + b) return 'muldiv:veces-plus';
	const swapped = op === '×' ? [applyOp(':', a, b), applyOp(':', b, a)] : [a * b];
	if (swapped.includes(answer)) return 'muldiv:swapped-op';
	if (answer === a + b) return 'muldiv:added';
	if (op === ':' && answer === b) return 'muldiv:divisor';
	if (answer === Math.abs(a - b)) return 'muldiv:subtracted';
	if (answer === a || answer === b) return 'muldiv:answered-number';
	const group = op === '×' ? [right - a, right + a, right - b, right + b] : [right - 1, right + 1];
	if (group.includes(answer)) return 'muldiv:table-fact';
	return 'muldiv:unknown';
}

// ── Two steps ──

export const TWO_TYPES = ['groups-join', 'groups-separate', 'join-share', 'separate-group', 'times-join'] as const;
export type TwoType = (typeof TWO_TYPES)[number];
/** Step 1 is a ∘ b (times-join: b × a, b veces a), step 2 m ∘ c. */
export type TwoMulDiv = { type: TwoType; a: number; b: number; c: number };

const TWO_OPS: Record<TwoType, [MulDivOp, MulDivOp]> = {
	'groups-join': ['×', '+'],
	'groups-separate': ['×', '-'],
	'join-share': ['+', ':'],
	'separate-group': ['-', ':'],
	'times-join': ['×', '+']
};
export const twoOps = (t: TwoType) => TWO_OPS[t];
const step1Operands = (s: TwoMulDiv): [number, number] => (s.type === 'times-join' ? [s.b, s.a] : [s.a, s.b]);
/** times-join adds Luis's own a in step 2; the others the third number c. */
const step2Other = (s: TwoMulDiv) => (s.type === 'times-join' ? s.a : s.c);
export const twoMid = (s: TwoMulDiv) => applyOp(TWO_OPS[s.type][0], ...step1Operands(s))!;
export const twoAnswer = (s: TwoMulDiv) => applyOp(TWO_OPS[s.type][1], twoMid(s), step2Other(s))!;

export function twoCalc(s: TwoMulDiv, step: 1 | 2): string {
	const [o1, o2] = TWO_OPS[s.type];
	if (step === 1) {
		const [x, y] = step1Operands(s);
		return `${x} ${OP_SIGN[o1]} ${y}`;
	}
	return `${twoMid(s)} ${OP_SIGN[o2]} ${step2Other(s)}`;
}

type TwoContext = {
	statement: (a: number, b: number, c: number) => string;
	question: string;
	/** What step 1 finds. */
	hidden: string;
	midFrame: [string, string];
	frame: [string, string];
	/** Why each step does what it does, never referring to a picture. */
	why: [(s: TwoMulDiv) => string, (s: TwoMulDiv) => string];
	names?: [string, string];
};

export const TWO_STORIES: Record<TwoType, TwoContext> = {
	'groups-join': {
		statement: (a, b, c) => `Marta tenía ${c} cromos. Hoy compra ${a} sobres de ${b} cromos cada uno.`,
		question: '¿Cuántos cromos tiene Marta ahora?',
		hidden: '¿Cuántos cromos compra hoy?',
		midFrame: ['Hoy compra', 'cromos.'],
		frame: ['Ahora Marta tiene', 'cromos.'],
		why: [(s) => `Son ${s.a} sobres iguales de ${s.b}, así que multiplicamos`, (s) => `Se juntan con los ${s.c} que tenía, así que sumamos`]
	},
	'groups-separate': {
		statement: (a, b, c) => `En la granja llenan ${a} cajas de ${b} huevos. Después se rompen ${c} huevos.`,
		question: '¿Cuántos huevos quedan sin romper?',
		hidden: '¿Cuántos huevos había en las cajas?',
		midFrame: ['En las cajas había', 'huevos.'],
		frame: ['Quedan', 'huevos sin romper.'],
		why: [(s) => `Son ${s.a} cajas iguales de ${s.b}, así que multiplicamos`, (s) => `Se rompen ${s.c}: quedan menos, así que restamos`]
	},
	'join-share': {
		statement: (a, b, c) =>
			`Pablo tiene ${a} canicas y su abuela le regala ${b} canicas más. Luego las reparte todas entre sus ${c} amigos, las mismas a cada uno.`,
		question: '¿Cuántas canicas le da a cada amigo?',
		hidden: '¿Cuántas canicas tiene Pablo después del regalo?',
		midFrame: ['Después del regalo tiene', 'canicas.'],
		frame: ['A cada amigo le da', 'canicas.'],
		why: [(s) => `Su abuela le regala ${s.b}: tiene más, así que sumamos`, (s) => `Reparte entre ${s.c} amigos en partes iguales, así que dividimos`]
	},
	'separate-group': {
		statement: (a, b, c) => `En el patio hay ${a} niños. ${b} niños se van a casa. Los demás hacen equipos de ${c} niños.`,
		question: '¿Cuántos equipos hacen?',
		hidden: '¿Cuántos niños se quedan en el patio?',
		midFrame: ['En el patio se quedan', 'niños.'],
		frame: ['Hacen', 'equipos.'],
		why: [(s) => `Se van ${s.b}: quedan menos, así que restamos`, (s) => `Hacen grupos de ${s.c}: buscamos cuántos grupos caben, así que dividimos`]
	},
	'times-join': {
		statement: (a, b) => `Luis tiene ${a} cromos. Ana tiene ${timesPhrase(b, 'cromos', false, 'Luis', 'de Luis')}.`,
		question: '¿Cuántos cromos tienen entre los dos?',
		hidden: '¿Cuántos cromos tiene Ana?',
		midFrame: ['Ana tiene', 'cromos.'],
		frame: ['Entre los dos tienen', 'cromos.'],
		why: [(s) => `${cap(timesWord(s.b))} es ${s.b} veces ${s.a}, así que multiplicamos`, (s) => `Juntamos los de Ana y los ${s.a} de Luis, así que sumamos`],
		names: ['Ana', 'Luis']
	}
};

/** «el triple» → «El triple». */
export const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

export function twoParts(s: TwoMulDiv) {
	const c = TWO_STORIES[s.type];
	return {
		statement: c.statement(s.a, s.b, s.c),
		question: c.question,
		hidden: c.hidden,
		midFrame: c.midFrame,
		frame: c.frame,
		why: [c.why[0](s), c.why[1](s)] as [string, string]
	};
}
export const twoMidSentence = (s: TwoMulDiv) => {
	const [x, y] = TWO_STORIES[s.type].midFrame;
	return `${x} ${twoMid(s)} ${y}`;
};
export const twoSentence = (s: TwoMulDiv) => {
	const [x, y] = TWO_STORIES[s.type].frame;
	return `${x} ${twoAnswer(s)} ${y}`;
};

/** Every story number (times-join has no c: it is 0), its result of step 1 and its answer differ, all from 2 to 99. */
export function generateTwo(seed: number, type: TwoType): TwoMulDiv {
	const r = rng(seed);
	for (;;) {
		let s: TwoMulDiv;
		switch (type) {
			case 'groups-join':
				s = { type, a: between(r, 2, 9), b: between(r, 2, 9), c: between(r, 2, 20) };
				break;
			case 'groups-separate': {
				const a = between(r, 2, 9);
				const b = between(r, 3, 9);
				s = { type, a, b, c: between(r, 2, Math.min(a * b - 2, 20)) };
				break;
			}
			case 'join-share': {
				const c = between(r, 2, 5);
				const m = c * between(r, 3, 9);
				s = { type, a: between(r, 2, m - 2), b: 0, c };
				s.b = m - s.a;
				break;
			}
			case 'separate-group': {
				const c = between(r, 2, 9);
				const m = c * between(r, 2, 9);
				const b = between(r, 2, 15);
				s = { type, a: m + b, b, c };
				break;
			}
			case 'times-join':
				s = { type, a: between(r, 2, 9), b: between(r, 2, 3), c: 0 };
				break;
		}
		const nums = [s.a, s.b, ...(type === 'times-join' ? [] : [s.c]), twoMid(s), twoAnswer(s)];
		if (new Set(nums).size === nums.length && nums.every((n) => n >= 2 && n <= 99)) return s;
	}
}

/** Both bar models: step 1, whose ? is the result of step 1, and step 2, where that result shows as «mid». */
export function twoModels(s: TwoMulDiv): [MulDivModel, MulDivModel] {
	const m = twoMid(s);
	const ans = twoAnswer(s);
	const mid: Seg = { value: m, show: 'mid' };
	const names = TWO_STORIES[s.type].names;
	switch (s.type) {
		case 'groups-join':
			return [stepModel('groups', v(s.a), v(s.b), q(m)), stepModel('join', mid, v(s.c), q(ans))];
		case 'groups-separate':
			return [stepModel('groups', v(s.a), v(s.b), q(m)), stepModel('separate', mid, v(s.c), q(ans))];
		case 'join-share':
			return [stepModel('join', v(s.a), v(s.b), q(m)), stepModel('share', mid, v(s.c), q(ans))];
		case 'separate-group':
			return [stepModel('separate', v(s.a), v(s.b), q(m)), stepModel('group', mid, v(s.c), q(ans))];
		case 'times-join':
			return [stepModel('times', v(s.b), v(s.a), q(m), names), stepModel('join', mid, v(s.a), q(ans))];
	}
}

/** The other operation a child may pick for a step: + and − swap, × becomes +, : becomes ×. */
const OTHER: Record<MulDivOp, MulDivOp> = { '+': '-', '-': '+', '×': '+', ':': '×' };

/** A wrong answer to a two-step story: step-one-wrong (work), step-one-only, wrong-op-step, answered-number, unknown. */
export function diagnoseTwo(s: TwoMulDiv, answer: number, work: number | null = null): MulDivMistake {
	if (work !== null && work !== twoMid(s)) return 'muldiv:step-one-wrong';
	if (answer === twoMid(s)) return 'muldiv:step-one-only';
	const [o1, o2] = TWO_OPS[s.type];
	const other = step2Other(s);
	const m1 = applyOp(OTHER[o1], ...step1Operands(s));
	const wrong = [applyOp(OTHER[o2], twoMid(s), other), m1 === null ? null : applyOp(o2, m1, other)];
	if (wrong.includes(answer)) return 'muldiv:wrong-op-step';
	if (answer === s.a || answer === s.b || (s.type !== 'times-join' && answer === s.c)) return 'muldiv:answered-number';
	return 'muldiv:unknown';
}
