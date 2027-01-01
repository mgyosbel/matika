import type { IconId } from '$lib/widgets/icons';
import { between, rng } from './random';

/** Collecting data (E1): sorting objects into categories, tally marks and questions about a tally table. */

/** One category of a survey: its name, with the id of the picture drawn next to it (never colour alone). */
export type Category = { icon: IconId; one: string; many: string; feminine: boolean };

/** What a tally table records: the fruit at break time, the animals on a farm… with its categories and how to ask about them. */
export type Survey = {
	title: string;
	/** "fruta" / "frutas", for "¿Cuántas frutas hay en total?". */
	one: string;
	many: string;
	feminine: boolean;
	/** "hay" or "hubo". */
	verb: string;
	most: string;
	least: string;
	categories: Category[];
};

export const SURVEYS = {
	fruta: {
		title: 'La fruta del recreo',
		one: 'fruta',
		many: 'frutas',
		feminine: true,
		verb: 'hay',
		most: '¿De qué fruta hay más?',
		least: '¿De qué fruta hay menos?',
		categories: [
			{ icon: 'manzana', one: 'manzana', many: 'manzanas', feminine: true },
			{ icon: 'platano', one: 'plátano', many: 'plátanos', feminine: false },
			{ icon: 'naranja', one: 'naranja', many: 'naranjas', feminine: true },
			{ icon: 'pera', one: 'pera', many: 'peras', feminine: true }
		]
	},
	granja: {
		title: 'Los animales de la granja',
		one: 'animal',
		many: 'animales',
		feminine: false,
		verb: 'hay',
		most: '¿De qué animal hay más?',
		least: '¿De qué animal hay menos?',
		categories: [
			{ icon: 'vaca', one: 'vaca', many: 'vacas', feminine: true },
			{ icon: 'cerdo', one: 'cerdo', many: 'cerdos', feminine: false },
			{ icon: 'gallina', one: 'gallina', many: 'gallinas', feminine: true },
			{ icon: 'oveja', one: 'oveja', many: 'ovejas', feminine: true }
		]
	},
	tiempo: {
		title: 'El tiempo del mes',
		one: 'día',
		many: 'días',
		feminine: false,
		verb: 'hubo',
		most: '¿Qué tiempo hizo más días?',
		least: '¿Qué tiempo hizo menos días?',
		categories: [
			{ icon: 'sol', one: 'día de sol', many: 'días de sol', feminine: false },
			{ icon: 'nube', one: 'día nublado', many: 'días nublados', feminine: false },
			{ icon: 'lluvia', one: 'día de lluvia', many: 'días de lluvia', feminine: false },
			{ icon: 'viento', one: 'día de viento', many: 'días de viento', feminine: false }
		]
	}
} as const satisfies Record<string, Survey>;
export type SurveyId = keyof typeof SURVEYS;
export const SURVEY_IDS = Object.keys(SURVEYS) as SurveyId[];

/** A tally table: how many of each category (by index into its survey). Plain data, apart from how it is drawn. */
export type DataTable = { survey: SurveyId; rows: { category: number; count: number }[] };

export type DataProblem =
	/** A mixed picture of `items` (category indexes): how many are `target`? */
	| { type: 'sort-count'; survey: SurveyId; items: number[]; target: number }
	/** How many tally marks? */
	| { type: 'tally-read'; count: number }
	/** How many in row `row`? */
	| { type: 'how-many'; table: DataTable; row: number }
	/** Which row has the most / the least? Answered with the row index. */
	| { type: 'most' | 'least'; table: DataTable }
	/** How many more in row `a` than in row `b`? */
	| { type: 'difference'; table: DataTable; a: number; b: number }
	/** How many in all rows together? */
	| { type: 'total'; table: DataTable };

export const DATA_MISTAKES = [
	'data:miscount-five',
	'data:off-by-one',
	'data:wrong-row',
	'data:more-less-swapped',
	'data:total-not-difference',
	'data:one-row',
	'data:missed-row',
	'data:difference-not-total',
	'data:unknown',
	// Pictograms and bar charts (E2).
	'data:counted-icons',
	'data:half-as-whole',
	'data:missed-half',
	'data:one-icon-each',
	'data:wrong-gridline'
] as const;
export type DataMistake = (typeof DATA_MISTAKES)[number];

export const countOf = (items: number[], category: number) => items.filter((i) => i === category).length;

export const tallyGroups = (n: number) => ({ fives: Math.floor(n / 5), loose: n % 5 });

const counts = (t: DataTable) => t.rows.map((r) => r.count);
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);

export function answerOf(p: DataProblem): number {
	switch (p.type) {
		case 'sort-count':
			return countOf(p.items, p.target);
		case 'tally-read':
			return p.count;
		case 'how-many':
			return p.table.rows[p.row].count;
		case 'most':
		case 'least': {
			const cs = counts(p.table);
			return cs.indexOf(p.type === 'most' ? Math.max(...cs) : Math.min(...cs));
		}
		case 'difference':
			return p.table.rows[p.a].count - p.table.rows[p.b].count;
		case 'total':
			return sum(counts(p.table));
	}
}

export const isCorrectData = (p: DataProblem, answer: number) => answer === answerOf(p);

/** True when `answer` is `n` tally marks read with a group of 5 counted as 4 or 6. */
export function isFiveMiscount(n: number, answer: number): boolean {
	const { fives, loose } = tallyGroups(n);
	if (fives === 0) return false;
	return [4, 6].some((size) => Array.from({ length: fives }, (_, k) => k + 1).some((wrong) => answer === (fives - wrong) * 5 + wrong * size + loose));
}

/** The row (index) other than `except` whose count is `answer`, or -1. */
export function otherRowWith(t: DataTable, answer: number, except: number[]): number {
	return t.rows.findIndex((r, i) => !except.includes(i) && r.count === answer);
}

export function diagnoseData(p: DataProblem, answer: number): DataMistake {
	const c = answerOf(p);
	if (answer === c) return 'data:unknown';
	switch (p.type) {
		case 'sort-count': {
			const others = new Set(p.items.filter((i) => i !== p.target).map((i) => countOf(p.items, i)));
			if (others.has(answer)) return 'data:wrong-row';
			return Math.abs(answer - c) === 1 ? 'data:off-by-one' : 'data:unknown';
		}
		case 'tally-read':
			if (isFiveMiscount(c, answer)) return 'data:miscount-five';
			return Math.abs(answer - c) === 1 ? 'data:off-by-one' : 'data:unknown';
		case 'how-many':
			if (otherRowWith(p.table, answer, [p.row]) >= 0) return 'data:wrong-row';
			if (isFiveMiscount(c, answer)) return 'data:miscount-five';
			return Math.abs(answer - c) === 1 ? 'data:off-by-one' : 'data:unknown';
		case 'most':
		case 'least': {
			const cs = counts(p.table);
			const opposite = cs.indexOf(p.type === 'most' ? Math.min(...cs) : Math.max(...cs));
			return answer === opposite ? 'data:more-less-swapped' : 'data:unknown';
		}
		case 'difference': {
			const [a, b] = [p.table.rows[p.a].count, p.table.rows[p.b].count];
			if (answer === a + b) return 'data:total-not-difference';
			if (answer === a || answer === b) return 'data:one-row';
			return Math.abs(answer - c) === 1 ? 'data:off-by-one' : 'data:unknown';
		}
		case 'total': {
			const cs = counts(p.table);
			if (cs.some((x) => answer === c - x)) return 'data:missed-row';
			if (cs.some((x) => cs.some((y) => x > y && answer === x - y))) return 'data:difference-not-total';
			return Math.abs(answer - c) === 1 ? 'data:off-by-one' : 'data:unknown';
		}
	}
}

export function shuffle<T>(r: () => number, xs: T[]): T[] {
	const out = [...xs];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(r() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

/** `size` distinct counts in lo..hi. */
function distinctCounts(r: () => number, size: number, lo: number, hi: number): number[] {
	return shuffle(
		r,
		Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
	).slice(0, size);
}

export function makeTable(r: () => number, survey: SurveyId, size: number, lo: number, hi: number): DataTable {
	const cats = shuffle(
		r,
		SURVEYS[survey].categories.map((_, i) => i)
	)
		.slice(0, size)
		.sort((a, b) => a - b);
	const cs = distinctCounts(r, size, lo, hi);
	return { survey, rows: cats.map((category, i) => ({ category, count: cs[i] })) };
}

/** A mixed picture of `size` categories, 2–5 of each. */
export function generateSortCount(seed: number, survey: SurveyId, size: number): Extract<DataProblem, { type: 'sort-count' }> {
	const r = rng(seed);
	const t = makeTable(r, survey, size, 2, 5);
	const items = shuffle(
		r,
		t.rows.flatMap((row) => Array(row.count).fill(row.category) as number[])
	);
	return { type: 'sort-count', survey, items, target: t.rows[between(r, 0, size - 1)].category };
}

export function generateTallyRead(seed: number, max: number, min = 3): Extract<DataProblem, { type: 'tally-read' }> {
	return { type: 'tally-read', count: between(rng(seed), min, max) };
}

export function generateHowMany(seed: number, survey: SurveyId, size: number): Extract<DataProblem, { type: 'how-many' }> {
	const r = rng(seed);
	const t = makeTable(r, survey, size, 1, 15);
	return { type: 'how-many', table: t, row: between(r, 0, size - 1) };
}

export function generateCompare(seed: number, survey: SurveyId, type: 'most' | 'least', size = 3): Extract<DataProblem, { type: 'most' | 'least' }> {
	return { type, table: makeTable(rng(seed), survey, size, 1, 12) };
}

/** Two of three rows, the first larger, at most 10 apart. */
export function generateDifference(seed: number, survey: SurveyId): Extract<DataProblem, { type: 'difference' }> {
	const r = rng(seed);
	const t = makeTable(r, survey, 3, 1, 11);
	const [b, a] = shuffle(r, [0, 1, 2])
		.slice(0, 2)
		.sort((x, y) => t.rows[x].count - t.rows[y].count);
	return { type: 'difference', table: t, a, b };
}

/** At most 10 in each row, 30 in all. */
export function generateTotal(seed: number, survey: SurveyId, size: number): Extract<DataProblem, { type: 'total' }> {
	return { type: 'total', table: makeTable(rng(seed), survey, size, 1, Math.min(10, Math.floor(30 / size) + 1)) };
}
