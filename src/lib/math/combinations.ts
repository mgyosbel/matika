import { rng } from './random';

/** Maximum total combinations in E7 (fits X1/X2 multiplication). */
export const MAX_TOTAL = 24;

export type ScenarioId = 'ropa' | 'menu' | 'helado' | 'merienda';

export type ChoiceItem = {
	id: string;
	label: string;
	short: string;
	/** Colour-blind-safe pattern kind used by hand-drawn Rough.js art. */
	pattern: 'solid' | 'stripes' | 'dots' | 'grid' | 'wave' | 'plain';
	color: string;
	/** Single letter badge shown with the drawing so colour is never alone. */
	letter: string;
	/** Optional existing icon id from `src/lib/widgets/icons.ts`. */
	icon?: 'manzana' | 'platano' | 'naranja' | 'pera' | 'galleta' | 'vaso' | 'botella';
};

export type ScenarioSpec = {
	id: ScenarioId;
	title: string;
	firstOne: string;
	firstMany: string;
	firstFem: boolean;
	secondOne: string;
	secondMany: string;
	secondFem: boolean;
	resultOne: string;
	resultMany: string;
	resultFem: boolean;
	/** True when both roles choose from the same flavours (ice-cream cone: bottom scoop vs top scoop). */
	orderedSameSet: boolean;
	first: readonly ChoiceItem[];
	second: readonly ChoiceItem[];
};

const ICE_FLAVOURS: readonly ChoiceItem[] = [
	{ id: 'fresa', label: 'fresa', short: 'Fre', pattern: 'dots', color: '#e06b82', letter: 'F' },
	{ id: 'chocolate', label: 'chocolate', short: 'Cho', pattern: 'grid', color: '#7a4a2a', letter: 'C' },
	{ id: 'vainilla', label: 'vainilla', short: 'Vai', pattern: 'plain', color: '#f3e1a6', letter: 'V' },
	{ id: 'limon', label: 'limón', short: 'Lim', pattern: 'stripes', color: '#e7cf42', letter: 'L' }
];

export const SCENARIOS: Record<ScenarioId, ScenarioSpec> = {
	ropa: {
		id: 'ropa',
		title: 'Conjuntos de ropa',
		firstOne: 'camiseta',
		firstMany: 'camisetas',
		firstFem: true,
		secondOne: 'pantalón',
		secondMany: 'pantalones',
		secondFem: false,
		resultOne: 'conjunto',
		resultMany: 'conjuntos',
		resultFem: false,
		orderedSameSet: false,
		first: [
			{ id: 'roja', label: 'roja lisa', short: 'Lisa', pattern: 'solid', color: '#d64541', letter: 'L' },
			{ id: 'azul', label: 'azul de rayas', short: 'Rayas', pattern: 'stripes', color: '#2b6cb0', letter: 'R' },
			{ id: 'amarilla', label: 'amarilla de lunares', short: 'Lun.', pattern: 'dots', color: '#e6b82e', letter: 'N' },
			{ id: 'verde', label: 'verde de cuadros', short: 'Cuad.', pattern: 'grid', color: '#2f9e4f', letter: 'C' }
		],
		second: [
			{ id: 'corto', label: 'corto', short: 'Cor.', pattern: 'solid', color: '#475569', letter: '1' },
			{ id: 'largo', label: 'largo', short: 'Lar.', pattern: 'stripes', color: '#2b6cb0', letter: '2' },
			{ id: 'peto', label: 'peto', short: 'Peto', pattern: 'grid', color: '#3b8260', letter: '3' },
			{ id: 'deporte', label: 'chándal', short: 'Chán.', pattern: 'dots', color: '#8a5a2b', letter: '4' },
			{ id: 'pana', label: 'pana', short: 'Pana', pattern: 'wave', color: '#b45309', letter: '5' },
			{ id: 'lino', label: 'lino', short: 'Lino', pattern: 'plain', color: '#c4b59c', letter: '6' }
		]
	},
	menu: {
		id: 'menu',
		title: 'Menús del comedor',
		firstOne: 'primer plato',
		firstMany: 'primeros platos',
		firstFem: false,
		secondOne: 'postre',
		secondMany: 'postres',
		secondFem: false,
		resultOne: 'menú',
		resultMany: 'menús',
		resultFem: false,
		orderedSameSet: false,
		first: [
			{ id: 'sopa', label: 'sopa', short: 'Sopa', pattern: 'wave', color: '#e08b3e', letter: 'S' },
			{ id: 'pasta', label: 'pasta', short: 'Pasta', pattern: 'stripes', color: '#e6b82e', letter: 'P' },
			{ id: 'ensalada', label: 'ensalada', short: 'Ens.', pattern: 'dots', color: '#3ca35a', letter: 'E' },
			{ id: 'arroz', label: 'arroz', short: 'Arroz', pattern: 'plain', color: '#dfd6c1', letter: 'A' }
		],
		second: [
			{ id: 'manzana', label: 'manzana', short: 'Manz.', pattern: 'solid', color: '#d62828', letter: 'M', icon: 'manzana' },
			{ id: 'platano', label: 'plátano', short: 'Plát.', pattern: 'stripes', color: '#f5b301', letter: 'P', icon: 'platano' },
			{ id: 'naranja', label: 'naranja', short: 'Nar.', pattern: 'dots', color: '#f08a24', letter: 'N', icon: 'naranja' },
			{ id: 'pera', label: 'pera', short: 'Pera', pattern: 'plain', color: '#9cc33a', letter: 'R', icon: 'pera' },
			{ id: 'galleta', label: 'galleta', short: 'Gall.', pattern: 'grid', color: '#c98a4b', letter: 'G', icon: 'galleta' },
			{ id: 'yogur', label: 'yogur', short: 'Yogur', pattern: 'wave', color: '#7fb3f0', letter: 'Y' }
		]
	},
	helado: {
		id: 'helado',
		title: 'Cucuruchos de dos bolas',
		firstOne: 'bola de abajo',
		firstMany: 'sabores abajo',
		firstFem: true,
		secondOne: 'bola de arriba',
		secondMany: 'sabores arriba',
		secondFem: true,
		resultOne: 'cucurucho',
		resultMany: 'cucuruchos',
		resultFem: false,
		orderedSameSet: true,
		first: ICE_FLAVOURS,
		second: ICE_FLAVOURS
	},
	merienda: {
		id: 'merienda',
		title: 'Meriendas',
		firstOne: 'bebida',
		firstMany: 'bebidas',
		firstFem: true,
		secondOne: 'pieza',
		secondMany: 'piezas',
		secondFem: true,
		resultOne: 'merienda',
		resultMany: 'meriendas',
		resultFem: true,
		orderedSameSet: false,
		first: [
			{ id: 'leche', label: 'leche', short: 'Leche', pattern: 'plain', color: '#eef4fa', letter: 'L', icon: 'vaso' },
			{ id: 'agua', label: 'agua', short: 'Agua', pattern: 'wave', color: '#7fb3f0', letter: 'A', icon: 'botella' },
			{ id: 'zumo', label: 'zumo', short: 'Zumo', pattern: 'stripes', color: '#f09c32', letter: 'Z' },
			{ id: 'batido', label: 'batido', short: 'Bat.', pattern: 'dots', color: '#e08ca2', letter: 'B' }
		],
		second: [
			{ id: 'galleta', label: 'galleta', short: 'Gall.', pattern: 'dots', color: '#d9a35b', letter: 'G', icon: 'galleta' },
			{ id: 'manzana', label: 'manzana', short: 'Manz.', pattern: 'solid', color: '#d62828', letter: 'M', icon: 'manzana' },
			{ id: 'platano', label: 'plátano', short: 'Plát.', pattern: 'stripes', color: '#f5b301', letter: 'P', icon: 'platano' },
			{ id: 'pera', label: 'pera', short: 'Pera', pattern: 'plain', color: '#9cc33a', letter: 'R', icon: 'pera' },
			{ id: 'naranja', label: 'naranja', short: 'Nar.', pattern: 'wave', color: '#f08a24', letter: 'N', icon: 'naranja' },
			{ id: 'bocadillo', label: 'bocadillo', short: 'Boc.', pattern: 'grid', color: '#c98a4b', letter: 'B' }
		]
	}
};

/** One ordered combination: [first item id, second item id]. */
export type Pair = [string, string];

/** Work state for tap-to-build list steps. */
export type CombinationsWork = {
	built: Pair[];
	pickA: string | null;
};

export const COMBINATION_MISTAKES = [
	'combinations:added-instead',
	'combinations:missed-pair',
	'combinations:duplicate-pair',
	'combinations:one-branch',
	'combinations:wrong-count'
] as const;
export type CombinationMistake = (typeof COMBINATION_MISTAKES)[number];

export type CombinationsProblem =
	| { type: 'build'; scenario: ScenarioId; a: number; b: number }
	| { type: 'count-list'; scenario: ScenarioId; a: number; b: number; dupIndex: number; seed: number }
	| { type: 'table'; scenario: ScenarioId; a: number; b: number }
	| { type: 'tree'; scenario: ScenarioId; a: number; b: number }
	| { type: 'multiply'; scenario: ScenarioId; a: number; b: number }
	| { type: 'paper'; scenario: ScenarioId; a: number; b: number };

export function itemsOf(scenario: ScenarioId, role: 'first' | 'second', count: number): readonly ChoiceItem[] {
	const list = SCENARIOS[scenario][role];
	if (count < 1 || count > list.length) {
		throw new Error(`Invalid count ${count} for ${scenario}.${role} (max ${list.length})`);
	}
	return list.slice(0, count);
}

export function findItem(scenario: ScenarioId, role: 'first' | 'second', id: string): ChoiceItem {
	const found = SCENARIOS[scenario][role].find((i) => i.id === id);
	if (!found) throw new Error(`Unknown item "${id}" in ${scenario}.${role}`);
	return found;
}

export function pairKey(pair: Pair): string {
	return `${pair[0]}|${pair[1]}`;
}

/** Enumerates every ordered pair from `first` and `second` (Cartesian product). */
export function enumeratePairs(first: readonly ChoiceItem[], second: readonly ChoiceItem[]): Pair[] {
	const out: Pair[] = [];
	for (const a of first) {
		for (const b of second) {
			out.push([a.id, b.id]);
		}
	}
	return out;
}

/** Counts total combinations strictly by enumeration. */
export function countCombinations(first: readonly ChoiceItem[], second: readonly ChoiceItem[]): number {
	return enumeratePairs(first, second).length;
}

/** Groups enumerated pairs by row, matching X1's equal groups (|first| rows of |second|). */
export function enumerateByRow(first: readonly ChoiceItem[], second: readonly ChoiceItem[]): Pair[][] {
	return first.map((a) => second.map((b) => [a.id, b.id] as Pair));
}

/** Number of options in a single branch of the tree diagram (|second|). */
export function countBranch(second: readonly ChoiceItem[]): number {
	return second.length;
}

/** Checks a built list of pairs against the complete enumerated set. */
export function checkPairList(
	built: readonly Pair[],
	first: readonly ChoiceItem[],
	second: readonly ChoiceItem[]
): { valid: Pair[]; missing: Pair[]; duplicates: Pair[]; isComplete: boolean } {
	const expected = enumeratePairs(first, second);
	const expectedKeys = new Set(expected.map(pairKey));
	const seen = new Set<string>();
	const valid: Pair[] = [];
	const duplicates: Pair[] = [];

	for (const pair of built) {
		const k = pairKey(pair);
		if (!expectedKeys.has(k)) continue;
		if (seen.has(k)) duplicates.push(pair);
		else {
			seen.add(k);
			valid.push(pair);
		}
	}
	const missing = expected.filter((pair) => !seen.has(pairKey(pair)));
	return { valid, missing, duplicates, isComplete: missing.length === 0 && duplicates.length === 0 };
}

/** Builds a list containing every distinct pair plus exactly one duplicate pair. */
export function buildDuplicateList(
	first: readonly ChoiceItem[],
	second: readonly ChoiceItem[],
	dupIndex: number,
	seed: number
): { list: Pair[]; duplicate: Pair } {
	const base = enumeratePairs(first, second);
	const duplicate: Pair = [...base[Math.abs(dupIndex) % base.length]] as Pair;
	const list: Pair[] = [...base, duplicate];
	const r = rng(seed);
	for (let i = list.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[list[i], list[j]] = [list[j], list[i]];
	}
	return { list, duplicate };
}

export function problemItems(p: CombinationsProblem): { first: readonly ChoiceItem[]; second: readonly ChoiceItem[] } {
	return {
		first: itemsOf(p.scenario, 'first', p.a),
		second: itemsOf(p.scenario, 'second', p.b)
	};
}

/** The correct answer for any problem, always computed by enumeration. */
export function answerOf(p: CombinationsProblem): number {
	const { first, second } = problemItems(p);
	return countCombinations(first, second);
}

export function isCorrectCombinations(p: CombinationsProblem, answer: number): boolean {
	return answer === answerOf(p);
}

/** Diagnoses a wrong answer against the known mistake patterns. */
export function diagnoseCombinations(p: CombinationsProblem, answer: number, work?: CombinationsWork): CombinationMistake {
	const { first, second } = problemItems(p);
	const total = countCombinations(first, second);
	const added = first.length + second.length;

	if (p.type === 'build' && work) {
		const status = checkPairList(work.built, first, second);
		if (status.duplicates.length > 0) return 'combinations:duplicate-pair';
		if (status.missing.length > 0) return 'combinations:missed-pair';
	}

	if (p.type === 'tree' && (answer === second.length || answer === first.length)) {
		return 'combinations:one-branch';
	}

	if (p.type === 'count-list') {
		const shown = buildDuplicateList(first, second, p.dupIndex, p.seed).list.length;
		if (answer === shown) return 'combinations:duplicate-pair';
	}

	if (answer === added && added !== total) {
		return 'combinations:added-instead';
	}

	if (answer === total - 1 || answer === total - 2) {
		return 'combinations:missed-pair';
	}

	if (p.type === 'build' && answer < total) {
		return 'combinations:missed-pair';
	}

	if (answer === total + 1 && (p.type === 'count-list' || p.type === 'build')) {
		return 'combinations:duplicate-pair';
	}

	return 'combinations:wrong-count';
}

/** Plural helper: `plural(1, 'camiseta', 'camisetas')` → `'1 camiseta'`. */
export const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** Generates a deterministic problem for Check-ins or tests, keeping totals ≤ MAX_TOTAL. */
export function generateCombinations(
	seed: number,
	type: Exclude<CombinationsProblem['type'], 'build' | 'paper'>
): CombinationsProblem {
	const r = rng(seed);
	const scenarios: ScenarioId[] = type === 'tree' ? ['ropa', 'menu', 'merienda'] : ['ropa', 'menu', 'helado', 'merienda'];
	const scenario = scenarios[Math.floor(r() * scenarios.length)];
	const spec = SCENARIOS[scenario];

	let a: number;
	let b: number;
	if (scenario === 'helado') {
		const options = type === 'count-list' ? [2] : [2, 3, 4];
		const n = options[Math.floor(r() * options.length)];
		a = n;
		b = n;
	} else if (type === 'count-list') {
		const choices: [number, number][] = [
			[2, 2],
			[2, 3],
			[3, 2]
		];
		[a, b] = choices[Math.floor(r() * choices.length)];
	} else if (type === 'tree') {
		const choices: [number, number][] = [
			[2, 3],
			[3, 2],
			[2, 4],
			[3, 3],
			[3, 4]
		];
		[a, b] = choices[Math.floor(r() * choices.length)];
	} else if (type === 'table') {
		const choices: [number, number][] = [
			[2, 3],
			[3, 2],
			[2, 4],
			[4, 2],
			[3, 3],
			[3, 4],
			[4, 3]
		];
		[a, b] = choices[Math.floor(r() * choices.length)];
	} else {
		const choices: [number, number][] = [
			[2, 4],
			[3, 3],
			[3, 4],
			[4, 3],
			[3, 5],
			[4, 4],
			[4, 5],
			[4, 6]
		].filter(([x, y]) => x <= spec.first.length && y <= spec.second.length && x * y <= MAX_TOTAL) as [number, number][];
		[a, b] = choices[Math.floor(r() * choices.length)];
	}

	if (type === 'count-list') {
		const total = countCombinations(itemsOf(scenario, 'first', a), itemsOf(scenario, 'second', b));
		return { type: 'count-list', scenario, a, b, dupIndex: Math.floor(r() * total), seed };
	}
	return { type, scenario, a, b };
}
