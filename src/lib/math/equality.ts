import { between, rng } from './random';

/** One number in an equality, or the blank (null) the Learner fills in. */
export type Term = number | null;

/** One side of an equality: a number (8), or two numbers and a sign (5 + 3, 13 − ?). */
export type Side = { a: Term; op?: '+' | '-'; b?: Term };

/**
 * A P2 problem. A true-or-false item (answer 1 = verdadera, 0 = falsa) has no blank; a blank has exactly one;
 * a story is a word problem with a missing start, written as ? + change = end (join) or ? − change = end.
 */
export type EqProblem =
	| { type: 'true-false'; left: Side; right: Side }
	| { type: 'blank'; left: Side; right: Side }
	| { type: 'story'; join: boolean; change: number; end: number; story: number };

export const EQUALITY_MISTAKES = [
	'equality:answer-is',
	'equality:add-all',
	'equality:wrong-way',
	'equality:off-by-one',
	'equality:unknown'
] as const;

export type EqualityMistake = (typeof EQUALITY_MISTAKES)[number];

/** The two sides of the equality; a story's is ? + change = end or ? − change = end. */
export function sides(p: EqProblem): [Side, Side] {
	if (p.type === 'story') return [{ a: null, op: p.join ? '+' : '-', b: p.change }, { a: p.end }];
	return [p.left, p.right];
}

/** What a side is worth, with x in the blank. */
export function sideValue(s: Side, x = 0): number {
	const a = s.a ?? x;
	if (!s.op) return a;
	const b = s.b ?? x;
	return s.op === '+' ? a + b : a - b;
}

/** True when a side holds the blank (?). */
export const hasBlank = (s: Side) => s.a === null || (s.op !== undefined && s.b === null);

/** How a blank side relates to the other side's value. */
export type BlankKind = 'solo' | 'add' | 'sub-start' | 'sub-change';

/** Split a blank or story problem into the blank side, the other side, its kind, and the known number on the blank side. */
export function blankPart(p: EqProblem): { blank: Side; other: Side; kind: BlankKind; known: number } {
	const [l, r] = sides(p);
	const [blank, other] = hasBlank(l) ? [l, r] : [r, l];
	if (!blank.op) return { blank, other, kind: 'solo', known: 0 };
	if (blank.op === '+') return { blank, other, kind: 'add', known: (blank.a ?? blank.b) as number };
	if (blank.a === null) return { blank, other, kind: 'sub-start', known: blank.b as number };
	return { blank, other, kind: 'sub-change', known: blank.a as number };
}

/** A side as written, with `hole` in the blank: «7 + ?», «13 − 7». */
export function sideText(s: Side, hole = '?'): string {
	const t = (n: Term | undefined) => (n === null || n === undefined ? hole : String(n));
	return s.op ? `${t(s.a)} ${s.op === '+' ? '+' : '−'} ${t(s.b)}` : t(s.a);
}

export const equationText = (p: EqProblem, hole = '?') => sides(p).map((s) => sideText(s, hole)).join(' = ');

/** True when both sides of a true-or-false item are worth the same. */
export const isTrue = (p: EqProblem) => sideValue(sides(p)[0]) === sideValue(sides(p)[1]);

/** 1 or 0 for true or false; otherwise the number that makes both sides worth the same. */
export function answerOf(p: EqProblem): number {
	if (p.type === 'true-false') return isTrue(p) ? 1 : 0;
	const { other, kind, known: k } = blankPart(p);
	const n = sideValue(other);
	if (kind === 'solo') return n;
	if (kind === 'add') return n - k;
	if (kind === 'sub-start') return n + k;
	return k - n;
}

/** The known numbers of a side. */
const known = (s: Side) => [s.a, s.b].filter((n): n is number => typeof n === 'number');

export function diagnoseEquality(p: EqProblem, answer: number): EqualityMistake {
	const c = answerOf(p);
	if (answer === c) return 'equality:unknown';
	const [l, r] = sides(p);
	if (p.type === 'true-false') {
		// Said false to a true one whose result is not alone on the right, or true to a + b = (a + b) + e.
		if (c === 1) return r.op || !l.op ? 'equality:answer-is' : 'equality:unknown';
		return l.op && r.op && sideValue(l) === r.a ? 'equality:answer-is' : 'equality:unknown';
	}
	const { other, kind, known: k } = blankPart(p);
	if (other.op) {
		if (answer === sideValue(other)) return 'equality:answer-is';
		if (answer === [...known(other), k].reduce((s, n) => s + n, 0)) return 'equality:add-all';
	} else {
		const n = other.a as number;
		if (kind === 'add' && answer === k + n) return 'equality:answer-is';
		if (kind === 'sub-start' && answer === Math.abs(n - k)) return 'equality:wrong-way';
		if (kind === 'sub-change' && answer === k + n) return 'equality:wrong-way';
	}
	if (Math.abs(answer - c) === 1) return 'equality:off-by-one';
	return 'equality:unknown';
}

/** Where the blank goes: a + ? = c, ? − b = c, a − ? = c, the result first (c = a + ?), or a sum on each side. */
export const BLANK_FORMS = ['add', 'sub-start', 'sub-change', 'add-right', 'sub-right', 'both'] as const;
export type BlankForm = (typeof BLANK_FORMS)[number];

export function generateBlank(seed: number, form: BlankForm): EqProblem {
	const r = rng(seed);
	const flip = r() < 0.5;
	if (form === 'add' || form === 'add-right') {
		const a = between(r, 3, 12);
		const x = between(r, 2, Math.min(9, 20 - a));
		const side: Side = flip ? { a: null, op: '+', b: a } : { a, op: '+', b: null };
		const total: Side = { a: a + x };
		return form === 'add' ? { type: 'blank', left: side, right: total } : { type: 'blank', left: total, right: side };
	}
	if (form === 'sub-start') {
		const b = between(r, 2, 9);
		const c = between(r, 2, 20 - b);
		return { type: 'blank', left: { a: null, op: '-', b }, right: { a: c } };
	}
	if (form === 'sub-change' || form === 'sub-right') {
		const a = between(r, 6, 20);
		const x = between(r, 2, Math.min(9, a - 2));
		const side: Side = { a, op: '-', b: null };
		const rest: Side = { a: a - x };
		return form === 'sub-change' ? { type: 'blank', left: side, right: rest } : { type: 'blank', left: rest, right: side };
	}
	// both: a + b = d + ?, with d neither a nor b, so the two sides look different.
	const s = between(r, 6, 20);
	const a = between(r, 2, s - 2);
	const b = s - a;
	let d = between(r, 1, s - 1);
	while (d === a || d === b) d = d === s - 1 ? 1 : d + 1;
	const full: Side = { a, op: '+', b };
	const part: Side = r() < 0.7 ? { a: d, op: '+', b: null } : { a: null, op: '+', b: d };
	return flip ? { type: 'blank', left: part, right: full } : { type: 'blank', left: full, right: part };
}

/** A number alone on each side (8 = 8), the operation on the left (5 + 3 = 8) or right (8 = 5 + 3), or on both. */
export const TF_FORMS = ['same', 'left', 'right', 'both'] as const;
export type TfForm = (typeof TF_FORMS)[number];

/** A value 1 or 2 away from v, kept within 1–20. */
function near(r: () => number, v: number): number {
	const d = between(r, 1, 2) * (r() < 0.5 ? -1 : 1);
	const w = v + d;
	return w >= 1 && w <= 20 ? w : v - d;
}

export function generateTrueFalse(seed: number, form: TfForm, truth: boolean): EqProblem {
	const r = rng(seed);
	const tf = (left: Side, right: Side): EqProblem => ({ type: 'true-false', left, right });
	if (form === 'same') {
		const n = between(r, 2, 19);
		return tf({ a: n }, { a: truth ? n : near(r, n) });
	}
	if (form === 'left' || form === 'right') {
		const plus = r() < 0.6;
		const v = between(r, 2, 18);
		const k = between(r, 1, Math.min(9, 20 - v));
		const op: Side = plus ? { a: v, op: '+', b: k } : { a: v + k, op: '-', b: k };
		const value = sideValue(op);
		const result: Side = { a: truth ? value : near(r, value) };
		return form === 'left' ? tf(op, result) : tf(result, op);
	}
	const s = between(r, 5, 16);
	const a = between(r, 2, s - 2);
	let d = between(r, 1, s - 1);
	while (d === a || d === s - a) d = d === s - 1 ? 1 : d + 1;
	const left: Side = { a, op: '+', b: s - a };
	if (truth) return tf(left, { a: d, op: '+', b: s - d });
	// Half the false ones are the classic a + b = (a + b) + e, which reads true if = means «the answer is».
	if (r() < 0.5) return tf(left, { a: s, op: '+', b: between(r, 1, 20 - s) });
	return tf(left, { a: d, op: '+', b: near(r, s - d) });
}

type Teller = (change: number, end: number) => string;

const JOIN_STORIES: Teller[] = [
	(c, e) => `Lucía tenía unos cromos. Le han dado ${c} más y ahora tiene ${e}. ¿Cuántos cromos tenía al principio?`,
	(c, e) => `En el autobús iban algunas personas. Han subido ${c} y ahora van ${e}. ¿Cuántas personas iban al principio?`,
	(c, e) => `En el árbol había unos pájaros. Han llegado ${c} más y ahora hay ${e}. ¿Cuántos pájaros había al principio?`
];

const TAKE_STORIES: Teller[] = [
	(c, e) => `Pablo tenía unas canicas. Ha regalado ${c} y le quedan ${e}. ¿Cuántas canicas tenía al principio?`,
	(c, e) => `En el plato había unas galletas. Nos hemos comido ${c} y quedan ${e}. ¿Cuántas galletas había al principio?`,
	(c, e) => `Marta tenía unos globos. Se le han escapado ${c} y le quedan ${e}. ¿Cuántos globos tenía al principio?`
];

export function storyText(p: Extract<EqProblem, { type: 'story' }>): string {
	return (p.join ? JOIN_STORIES : TAKE_STORIES)[p.story](p.change, p.end);
}

/** A missing-start story: something joined (? + change = end) or taken away (? − change = end), every amount 2 or more. */
export function generateStory(seed: number, join: boolean): EqProblem {
	const r = rng(seed);
	const change = between(r, 2, 9);
	const start = join ? between(r, 2, 20 - change) : between(r, change + 2, 20);
	const end = join ? start + change : start - change;
	return { type: 'story', join, change, end, story: between(r, 0, (join ? JOIN_STORIES : TAKE_STORIES).length - 1) };
}

const EXPR = String.raw`\d+(?:\s*[+−]\s*\d+)*`;
const CHAIN = new RegExp(String.raw`${EXPR}(?:\s*=\s*${EXPR})+`, 'g');
const evaluate = (e: string) =>
	e
		.split(/\s*(?=[+−])/)
		.reduce((s, t) => (t.startsWith('−') ? s - Number(t.slice(1)) : s + Number(t.replace('+', ''))), 0);

/** Every equality written in `text` (5 + 3 = 8) whose sides are not worth the same; ones with a blank (?) are skipped. */
export function falseEqualities(text: string): string[] {
	const out: string[] = [];
	for (const m of text.matchAll(CHAIN)) {
		const before = text.slice(0, m.index).trimEnd().slice(-1);
		const after = text.slice(m.index + m[0].length).trimStart()[0] ?? '';
		if ('+−?'.includes(before) && before !== '') continue;
		if ('+−?'.includes(after) && after !== '') continue;
		const values = m[0].split('=').map((e) => evaluate(e.replace(/\s/g, '')));
		if (values.some((v) => v !== values[0])) out.push(m[0]);
	}
	return out;
}
