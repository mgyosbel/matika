import { between, pick, rng } from './random';

/**
 * Combined operations (X15): a small parser and evaluator with the Spain primaria priority rules («primero los
 * paréntesis, luego multiplicaciones y divisiones, por último sumas y restas»; same level, left to right), a
 * step-by-step evaluator, and the faulty orders a child may follow, simulated so a wrong answer can be diagnosed.
 * Expressions are strings as shown («8 − (3 + 2)», ADR 0001: «×», «:» and a true minus «−»).
 */
export type CombOp = '+' | '-' | '×' | ':';

export const COMB_SIGN: Record<CombOp, string> = { '+': '+', '-': '−', '×': '×', ':': ':' };
const OP_NOUN: Record<CombOp, string> = { '+': 'la suma', '-': 'la resta', '×': 'la multiplicación', ':': 'la división' };
const high = (o: CombOp) => o === '×' || o === ':';

type Tok = { num: number } | { op: CombOp; id: number } | '(' | ')';

function tokenize(src: string): Tok[] {
	const out: Tok[] = [];
	let id = 0;
	for (const m of src.matchAll(/\s*(\d+|[()+\-−×:]|\S)/g)) {
		const t = m[1];
		if (/^\d+$/.test(t)) out.push({ num: Number(t) });
		else if (t === '(' || t === ')') out.push(t);
		else if (t === '+' || t === '×' || t === ':') out.push({ op: t, id: id++ });
		else if (t === '-' || t === '−') out.push({ op: '-', id: id++ });
		else throw new Error(`Unknown symbol «${t}» in «${src}»`);
	}
	return out;
}

/** The tree of an expression; each operation keeps its id, its place from the left among the operations. */
export type Node = { num: number } | { op: CombOp; id: number; left: Node; right: Node; paren: boolean };

export function parse(src: string): Node {
	const toks = tokenize(src);
	let i = 0;
	const atom = (): Node => {
		const t = toks[i++];
		if (t === '(') {
			const n = sum();
			if (toks[i++] !== ')') throw new Error(`Missing ) in «${src}»`);
			if ('num' in n) throw new Error(`Brackets around a single number in «${src}»`);
			if (n.paren) throw new Error(`Doubled brackets in «${src}»`);
			return { ...n, paren: true };
		}
		if (t && typeof t === 'object' && 'num' in t) return t;
		throw new Error(`Expected a number in «${src}»`);
	};
	const level = (next: () => Node, ops: CombOp[]) => (): Node => {
		let n = next();
		for (let t = toks[i]; t && typeof t === 'object' && 'op' in t && ops.includes(t.op); t = toks[i]) {
			i++;
			n = { op: t.op, id: t.id, left: n, right: next(), paren: false };
		}
		return n;
	};
	const product = level(atom, ['×', ':']);
	const sum = level(product, ['+', '-']);
	const n = sum();
	if (i !== toks.length) throw new Error(`Unexpected end of «${src}»`);
	return n;
}

const apply = (o: CombOp, a: number, b: number) => (o === '+' ? a + b : o === '-' ? a - b : o === '×' ? a * b : a / b);

/** The value with the right priority (a fraction or a negative number when the expression has one). */
export function evaluate(src: string | Node): number {
	const n = typeof src === 'string' ? parse(src) : src;
	return 'num' in n ? n.num : apply(n.op, evaluate(n.left), evaluate(n.right));
}

const show = (n: Node): string => ('num' in n ? String(n.num) : `${n.paren ? '(' : ''}${show(n.left)} ${COMB_SIGN[n.op]} ${show(n.right)}${n.paren ? ')' : ''}`);
const bare = (n: Node): string => ('num' in n ? String(n.num) : show({ ...n, paren: false }));

/** Every operation in order from the left, its whole operation as written and, if both sides are numbers, its value. */
export function opsOf(src: string): { id: number; op: CombOp; text: string; value: number | null }[] {
	const out: { id: number; op: CombOp; text: string; value: number | null }[] = [];
	const walk = (n: Node) => {
		if ('num' in n) return;
		walk(n.left);
		out.push({
			id: n.id,
			op: n.op,
			text: bare(n),
			value: 'num' in n.left && 'num' in n.right ? apply(n.op, n.left.num, n.right.num) : null
		});
		walk(n.right);
	};
	walk(parse(src));
	return out.sort((a, b) => a.id - b.id);
}

/** The accessible name of an operation: «la multiplicación 2 × 6». */
export const opName = (src: string, id: number) => {
	const o = opsOf(src)[id];
	return `${OP_NOUN[o.op]} ${o.text}`;
};
export const opNoun = (o: CombOp) => OP_NOUN[o];

/** The way a child takes the operations: the right one, or a faulty order. */
export type Order = 'right' | 'left-to-right' | 'brackets-ignored' | 'right-to-left';
/** The faulty orders, in the precedence their diagnosis follows when two give the same answer. */
export const ORDERS = ['brackets-ignored', 'left-to-right', 'right-to-left'] as const;
export type FaultyOrder = (typeof ORDERS)[number];

/** The operation taken next in a flat list: inside the first innermost brackets, by the order's rule. */
function nextIndex(toks: Tok[], order: Order): number {
	let lo = 0;
	let hi = toks.length;
	for (let j = 0; j < toks.length; j++) {
		if (toks[j] === '(') lo = j + 1;
		if (toks[j] === ')') {
			hi = j;
			break;
		}
	}
	const ops: number[] = [];
	for (let j = lo; j < hi; j++) if (typeof toks[j] === 'object' && 'op' in (toks[j] as object)) ops.push(j);
	const opOf = (j: number) => (toks[j] as { op: CombOp }).op;
	if (order === 'left-to-right') return ops[0];
	const top = ops.some((j) => high(opOf(j))) ? ops.filter((j) => high(opOf(j))) : ops;
	if (order !== 'right-to-left') return top[0];
	// Right to left within the first run of same-level operations: in 2 × 3 − 4 × 5 the products don't touch.
	let k = 0;
	while (k + 1 < top.length && ops.indexOf(top[k + 1]) === ops.indexOf(top[k]) + 1) k++;
	return top[k];
}

type Run = { value: number | null; order: number[]; steps: { op: number; calc: string; value: number; after: string }[] };

const flat = (toks: Tok[]) =>
	toks
		.map((t) => (t === '(' || t === ')' ? t : 'num' in t ? String(t.num) : COMB_SIGN[t.op]))
		.join(' ')
		.replace(/\( /g, '(')
		.replace(/ \)/g, ')');

/** Takes the operations one at a time in the given order; stops (value null) at a negative or uneven step. */
function run(src: string, order: Order): Run {
	let toks = tokenize(src);
	if (order === 'brackets-ignored') toks = toks.filter((t) => t !== '(' && t !== ')');
	const out: Run = { value: null, order: [], steps: [] };
	while (toks.length > 1) {
		const j = nextIndex(toks, order === 'brackets-ignored' ? 'right' : order);
		const [a, o, b] = [toks[j - 1], toks[j], toks[j + 1]] as [{ num: number }, { op: CombOp; id: number }, { num: number }];
		const v = apply(o.op, a.num, b.num);
		out.order.push(o.id);
		if (!Number.isInteger(v) || v < 0) return out;
		toks = [...toks.slice(0, j - 1), { num: v }, ...toks.slice(j + 2)];
		for (let k = 1; k < toks.length - 1; k++)
			if (toks[k - 1] === '(' && toks[k + 1] === ')') toks = [...toks.slice(0, k - 1), toks[k], ...toks.slice(k + 2)];
		out.steps.push({ op: o.id, calc: `${a.num} ${COMB_SIGN[o.op]} ${b.num}`, value: v, after: flat(toks) });
	}
	out.value = (toks[0] as { num: number }).num;
	return out;
}

/** The right steps: each operation, its calculation and value, and the expression left after it. */
export const stepsOf = (src: string) => run(src, 'right').steps;
/** The operation that goes first. */
export const firstOp = (src: string) => run(src, 'right').order[0];

/** A faulty order played through: its value (null if it goes below zero or divides unevenly), first operation and order. */
export function simulate(src: string, order: FaultyOrder): { value: number | null; first: number; order: number[] } {
	const r = run(src, order);
	return { value: r.value, first: r.order[0], order: r.order };
}

export const COMBINED_MISTAKES = [
	'combined:brackets-ignored',
	'combined:left-to-right',
	'combined:right-to-left',
	'combined:slip',
	'combined:wrong-first',
	'combined:story-brackets'
] as const;
export type CombinedMistake = (typeof COMBINED_MISTAKES)[number];

const rightOrder = (src: string) => run(src, 'right').order.join();

/** A wrong value: the first faulty order (in ORDERS' precedence) that differs from the right one and gives it, else a slip. */
export function diagnoseValue(src: string, answer: number): CombinedMistake {
	for (const o of ORDERS) {
		const s = simulate(src, o);
		if (s.order.join() !== rightOrder(src) && s.value === answer) return `combined:${o}`;
	}
	return 'combined:slip';
}

/** A wrong operation picked first: the faulty order that starts there, in the same precedence. */
export function diagnoseFirst(src: string, picked: number): CombinedMistake {
	for (const o of ORDERS) if (simulate(src, o).first === picked) return `combined:${o}`;
	return 'combined:wrong-first';
}

/** What an expression practises: brackets (+ and −, or × with brackets), × and : before + and −, the same level, or three operations. */
export const EXPR_KINDS = ['brackets', 'priority', 'same-level', 'three'] as const;
export type ExprKind = (typeof EXPR_KINDS)[number];

type R = () => number;
const TEMPLATES: Record<ExprKind, ((r: R) => string)[]> = {
	brackets: [
		(r) => `${between(r, 12, 30)} − (${between(r, 2, 9)} + ${between(r, 2, 9)})`,
		(r) => `${between(r, 12, 30)} − (${between(r, 6, 12)} − ${between(r, 2, 5)})`,
		(r) => `(${between(r, 2, 6)} + ${between(r, 2, 5)}) × ${between(r, 2, 5)}`,
		(r) => `${between(r, 2, 5)} × (${between(r, 6, 10)} − ${between(r, 2, 5)})`
	],
	priority: [
		(r) => `${between(r, 2, 20)} + ${between(r, 2, 6)} × ${between(r, 2, 6)}`,
		(r) => `${between(r, 30, 60)} − ${between(r, 2, 6)} × ${between(r, 2, 6)}`,
		(r) => {
			const c = between(r, 2, 5);
			return `${between(r, 2, 20)} + ${c * between(r, 2, 6)} : ${c}`;
		},
		(r) => {
			const c = between(r, 2, 5);
			return `${between(r, 10, 30)} − ${c * between(r, 2, 6)} : ${c}`;
		}
	],
	'same-level': [
		(r) => `${between(r, 10, 20)} − ${between(r, 2, 8)} + ${between(r, 2, 8)}`,
		(r) => `${between(r, 15, 30)} − ${between(r, 2, 8)} − ${between(r, 2, 6)}`,
		(r) => {
			const b = between(r, 2, 4);
			const c = between(r, 2, 4);
			return `${b * c * between(r, 2, 4)} : ${b} : ${c}`;
		},
		(r) => {
			const b = between(r, 2, 5);
			return `${b * between(r, 2, 6)} : ${b} × ${between(r, 2, 5)}`;
		}
	],
	three: [
		(r) => `${between(r, 2, 15)} + ${between(r, 2, 5)} × (${between(r, 5, 9)} − ${between(r, 2, 4)})`,
		(r) => `${between(r, 2, 6)} × ${between(r, 2, 6)} − ${between(r, 2, 4)} × ${between(r, 2, 4)}`,
		(r) => {
			const c = between(r, 2, 5);
			const s = c * between(r, 2, 6);
			const a = between(r, 1, s - 1);
			return `(${a} + ${s - a}) : ${c} + ${between(r, 2, 9)}`;
		},
		(r) => `${between(r, 25, 50)} − ${between(r, 2, 5)} × ${between(r, 2, 5)} + ${between(r, 2, 9)}`
	]
};

/** True for an expression worth practising: see generateExpr. */
export function goodExpr(src: string): boolean {
	const right = run(src, 'right');
	if (right.value === null || right.value > 100 || right.steps.some((s) => s.value > 100)) return false;
	let relevant = 0;
	for (const o of ORDERS) {
		const s = simulate(src, o);
		if (s.order.join() === right.order.join()) continue;
		relevant++;
		if (s.value === right.value) return false;
	}
	const first = right.steps[0];
	if (opsOf(src).some((o) => o.id !== first.op && o.value === first.value)) return false;
	return relevant > 0;
}

/**
 * An expression of a kind: whole numbers, no step below zero, exact divisions, a result up to 100, at least one
 * faulty order that takes the operations differently, every such order giving a different answer, and no other
 * operation whose value matches the first step's (so picking the wrong one never looks right).
 */
export function generateExpr(seed: number, kind: ExprKind, template?: number): string {
	const r = rng(seed);
	const list = TEMPLATES[kind];
	for (let tries = 0; tries < 500; tries++) {
		const t = template === undefined ? pick(r, list) : list[template % list.length];
		const e = t(r);
		if (goodExpr(e)) return e;
	}
	throw new Error(`No ${kind} expression for seed ${seed}`);
}

/**
 * A story to write as an expression. Its two options are without and with brackets; `flip` (seeded) shows the
 * one with brackets first, so the right button's position never follows from the story type.
 */
export type CombStoryType = 'groups-plus' | 'two-groups' | 'share-after' | 'eat-packs';
export const COMB_STORY_TYPES: readonly CombStoryType[] = ['groups-plus', 'two-groups', 'share-after', 'eat-packs'];
export type CombStory = { type: CombStoryType; a: number; b: number; c: number; flip?: boolean };

type StoryText = { statement: string; question: string; options: [string, string]; right: 0 | 1 };

export function storyParts(s: CombStory): StoryText {
	const t = storyText(s);
	return s.flip ? { ...t, options: [t.options[1], t.options[0]], right: t.right === 0 ? 1 : 0 } : t;
}

/** The story with its options [without brackets, with brackets]. */
function storyText(s: CombStory): StoryText {
	const { a, b, c } = s;
	switch (s.type) {
		case 'groups-plus':
			return {
				statement: `Lucía tiene ${a} bolsas de ${b} canicas y ${c} canicas sueltas.`,
				question: '¿Qué cuenta da el total de canicas?',
				options: [`${a} × ${b} + ${c}`, `${a} × (${b} + ${c})`],
				right: 0
			};
		case 'two-groups':
			return {
				statement: `En una caja hay ${a} filas de ${c} huevos, y en otra caja, ${b} filas de ${c} huevos.`,
				question: '¿Qué cuenta da el total de huevos?',
				options: [`${a} + ${b} × ${c}`, `(${a} + ${b}) × ${c}`],
				right: 1
			};
		case 'share-after':
			return {
				statement: `Pablo tiene ${a} cromos. Le regalan ${b} y reparte todos a partes iguales entre ${c} amigos.`,
				question: '¿Qué cuenta dice cuántos cromos recibe cada amigo?',
				options: [`${a} + ${b} : ${c}`, `(${a} + ${b}) : ${c}`],
				right: 1
			};
		case 'eat-packs':
			return {
				statement: `Hay ${a} galletas. Nos comemos ${b} paquetes de ${c} galletas.`,
				question: '¿Qué cuenta dice cuántas galletas quedan?',
				options: [`${a} − ${b} × ${c}`, `(${a} − ${b}) × ${c}`],
				right: 0
			};
	}
}

export const storyExpr = (s: CombStory) => {
	const p = storyParts(s);
	return p.options[p.right];
};

/**
 * A story with numbers that keep the right expression whole and its two options' values different. Except for
 * «groups-plus» (whose expression needs no brackets and has one order only), the expression is also a goodExpr.
 */
export function generateStory(seed: number, type: CombStoryType): CombStory {
	const r = rng(seed);
	for (let tries = 0; tries < 500; tries++) {
		const s: CombStory =
			type === 'share-after'
				? (() => {
						const c = between(r, 2, 5);
						const t = c * between(r, 3, 9);
						const a = between(r, 2, t - 2);
						return { type, a, b: t - a, c };
					})()
				: type === 'eat-packs'
					? { type, a: between(r, 20, 50), b: between(r, 2, 4), c: between(r, 2, 6) }
					: { type, a: between(r, 2, 6), b: between(r, 2, 6), c: between(r, 2, 9) };
		const p = storyParts(s);
		const [x, y] = p.options.map((o) => evaluate(o));
		if (goodStory(s) && x !== y && !(s.a === s.b && type === 'two-groups')) return { ...s, flip: r() < 0.5 };
	}
	throw new Error(`No ${type} story for seed ${seed}`);
}

function goodStory(s: CombStory): boolean {
	const e = storyExpr(s);
	const r = run(e, 'right');
	return r.value !== null && r.value <= 100 && (s.type === 'groups-plus' || goodExpr(e));
}
