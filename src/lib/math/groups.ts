import type { IconId } from '$lib/widgets/icons';
import { between, rng } from './random';

/**
 * Equal groups (X1). Convention (Spain): 4 × 3 is read «cuatro por tres» and means 4 grupos de 3,
 * so the first factor counts the groups and the second their size. Arrays follow it as filas × columnas.
 */
export const MAX_GROUPS = 5;
export const MAX_SIZE = 10;
export const MAX_PRODUCT = 50;

/** Answers to «¿Son grupos iguales?». */
export const NOT_EQUAL = 0;
export const EQUAL = 1;

type Noun = { one: string; many: string; fem: boolean };
/** How a group is drawn: a plate (or basket), a box, a row, or nothing (drawn by the Learner). */
export type Holder = 'plate' | 'box' | 'row' | 'none';
export type ItemInfo = Noun & { icon?: IconId; container: Noun & { shape: Holder } };

export const ITEMS = {
	galleta: { one: 'galleta', many: 'galletas', fem: true, icon: 'galleta', container: { one: 'plato', many: 'platos', fem: false, shape: 'plate' } },
	huevo: { one: 'huevo', many: 'huevos', fem: false, icon: 'huevo', container: { one: 'caja', many: 'cajas', fem: true, shape: 'box' } },
	lapiz: { one: 'lápiz', many: 'lápices', fem: false, icon: 'lapiz', container: { one: 'estuche', many: 'estuches', fem: false, shape: 'box' } },
	manzana: { one: 'manzana', many: 'manzanas', fem: true, icon: 'manzana', container: { one: 'cesta', many: 'cestas', fem: true, shape: 'plate' } },
	silla: { one: 'silla', many: 'sillas', fem: true, icon: 'silla', container: { one: 'fila', many: 'filas', fem: true, shape: 'row' } },
	circulo: { one: 'círculo', many: 'círculos', fem: false, container: { one: 'grupo', many: 'grupos', fem: false, shape: 'none' } }
} as const satisfies Record<string, ItemInfo>;
export type GroupsItem = keyof typeof ITEMS;

/** Items drawn in plates or boxes, for groups that are not rows. */
const GROUPED: GroupsItem[] = ['galleta', 'huevo', 'lapiz', 'manzana'];

/** How a total is asked: counting the picture, a repeated sum, a product, an array, a word problem, or drawn in the notebook. */
export type TotalAsk = 'count' | 'sum' | 'times' | 'array' | 'word' | 'draw';

export type Expr = { op: '×' | '+'; a: number; b: number };

export type GroupsProblem =
	| { type: 'equal'; sizes: number[]; item: GroupsItem }
	| { type: 'total'; groups: number; size: number; item: GroupsItem; ask: TotalAsk }
	| { type: 'expression'; groups: number; size: number; item: GroupsItem; options: Expr[] };

export const GROUPS_MISTAKES = [
	'groups:added',
	'groups:counted-groups',
	'groups:counted-one-group',
	'groups:group-off',
	'groups:size-off',
	'groups:miscount',
	'groups:unequal-as-equal',
	'groups:equal-as-unequal',
	'groups:other'
] as const;
export type GroupsMistake = (typeof GROUPS_MISTAKES)[number];

const noun = (n: number, w: Noun) => `${n} ${n === 1 ? w.one : w.many}`;

/** «las» or «los», for any noun. */
export const article = (w: Noun) => (w.fem ? 'las' : 'los');
/** «todas» or «todos». */
export const all = (w: Noun) => (w.fem ? 'todas' : 'todos');
/** «el mismo número de galletas en cada plato». */
export const sameNumber = (item: GroupsItem) => `el mismo número de ${ITEMS[item].many} en cada ${ITEMS[item].container.one}`;
/** Whether a total is asked with no picture: word problems and drawings. */
export const noPicture = (ask: TotalAsk) => ask === 'word' || ask === 'draw';

/** «1 galleta», «3 galletas». */
export const countText = (n: number, item: GroupsItem) => noun(n, ITEMS[item]);

/** «4 platos con 3 galletas en cada uno». */
export function groupsOf(groups: number, size: number, item: GroupsItem): string {
	const c = ITEMS[item].container;
	return `${noun(groups, c)} con ${countText(size, item)}${groups > 1 ? ` en cada ${c.fem ? 'una' : 'uno'}` : ''}`;
}

/** «4 grupos de 3». */
export const groupsWord = (groups: number, size: number) => `${groups} ${groups === 1 ? 'grupo' : 'grupos'} de ${size}`;

export const exprText = (e: Expr) => `${e.a} ${e.op} ${e.b}`;

/** «3 + 3 + 3 + 3». */
export const sumText = (groups: number, size: number) => Array.from({ length: groups }, () => size).join(' + ');

/** «3, 6, 9, 12»: counting the groups' items size by size. */
export const skipCount = (groups: number, size: number) => Array.from({ length: groups }, (_, i) => (i + 1) * size).join(', ');

export function answerOf(p: GroupsProblem): number {
	switch (p.type) {
		case 'equal':
			return p.sizes.every((n) => n === p.sizes[0]) ? EQUAL : NOT_EQUAL;
		case 'total':
			return p.groups * p.size;
		case 'expression':
			return p.options.findIndex((o) => o.op === '×' && o.a === p.groups && o.b === p.size);
	}
}

/**
 * A wrong total's mistake. When two patterns give the same number, the first in this order wins, on purpose:
 * added (3 × 3 → 6 and 4 × 2 → 6 are also a group off), counted-groups (3 × 3 → 3 is also one group),
 * counted-one-group, group-off, miscount. So a slip of 2 with groups of 2 is a group off, not a miscount.
 */
function diagnoseTotal(groups: number, size: number, answer: number): GroupsMistake {
	const product = groups * size;
	if (answer === groups + size) return 'groups:added';
	if (answer === groups) return 'groups:counted-groups';
	if (answer === size) return 'groups:counted-one-group';
	if (answer === product + size || answer === product - size) return 'groups:group-off';
	if (Math.abs(answer - product) <= 2) return 'groups:miscount';
	return 'groups:other';
}

export function diagnoseGroups(p: GroupsProblem, answer: number): GroupsMistake {
	switch (p.type) {
		case 'equal':
			return answerOf(p) === EQUAL ? 'groups:equal-as-unequal' : 'groups:unequal-as-equal';
		case 'total':
			return diagnoseTotal(p.groups, p.size, answer);
		case 'expression': {
			const o = p.options[answer];
			if (!o) return 'groups:other';
			if (o.op === '+') return 'groups:added';
			return o.a !== p.groups ? 'groups:group-off' : 'groups:size-off';
		}
	}
}

/** Factors with a clear sum ≠ product (excludes 2 and 2) and a product of at most 50. */
function factors(r: () => number, maxGroups: number, maxSize: number): [number, number] {
	for (;;) {
		const g = between(r, 2, maxGroups);
		const s = between(r, 2, Math.min(maxSize, Math.floor(MAX_PRODUCT / g)));
		if (!(g === 2 && s === 2)) return [g, s];
	}
}

const pick = <T>(r: () => number, xs: readonly T[]) => xs[Math.floor(r() * xs.length)];

/** Equal groups, or groups where exactly one differs from the rest by 2 or more. */
export function generateEqual(seed: number, equal: boolean): GroupsProblem {
	const r = rng(seed);
	const it = pick(r, GROUPED);
	const n = between(r, 3, 4);
	const base = between(r, 2, 5);
	const sizes = Array.from({ length: n }, () => base);
	if (!equal) {
		const up = base < 3 || r() < 0.5;
		sizes[between(r, 0, n - 1)] = up ? base + between(r, 2, 3) : base - 2;
	}
	return { type: 'equal', sizes, item: it };
}

/** A total to find. Pictures to count stay small (groups of at most 5, arrays of at most 6 columns). */
export function generateTotal(seed: number, ask: TotalAsk): GroupsProblem {
	const r = rng(seed);
	const it = (ask === 'array' ? 'silla' : ask === 'draw' ? 'circulo' : pick(r, GROUPED));
	const maxSize = ask === 'count' || ask === 'sum' || ask === 'draw' ? 5 : ask === 'array' ? 6 : MAX_SIZE;
	const [groups, size] = factors(r, ask === 'draw' ? 4 : MAX_GROUPS, maxSize);
	return { type: 'total', groups, size, item: it, ask };
}

/** The options for «¿Qué operación es?»: the product, the sum of the two numbers, and one group or one item off. Seeded order. */
export function expressionOptions(groups: number, size: number, seed: number): Expr[] {
	const r = rng(seed * 7 + 3);
	const product = groups * size;
	const near: Expr[] = [
		{ op: '×', a: groups + 1, b: size },
		{ op: '×', a: groups, b: size + 1 },
		{ op: '×', a: groups - 1, b: size },
		{ op: '×', a: groups, b: size - 1 }
	].filter((e) => e.a >= 2 && e.b >= 2 && e.a <= MAX_GROUPS && e.a * e.b !== product && e.a * e.b <= MAX_PRODUCT) as Expr[];
	const opts: Expr[] = [{ op: '×', a: groups, b: size }, { op: '+', a: groups, b: size }, pick(r, near)];
	for (let i = opts.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[opts[i], opts[j]] = [opts[j], opts[i]];
	}
	return opts;
}

export function generateExpression(seed: number): GroupsProblem {
	const r = rng(seed);
	const it = pick(r, GROUPED);
	const [groups, size] = factors(r, 4, 6);
	return { type: 'expression', groups, size, item: it, options: expressionOptions(groups, size, seed) };
}
