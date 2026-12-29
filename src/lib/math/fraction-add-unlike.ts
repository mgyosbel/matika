import { gcd, simplify } from './equivalent-fractions';
import { fractionWords, type FractionValue } from './fractions';
import { pick, rng } from './random';

export type AddUnlikeOp = 'add' | 'sub';
export type AddUnlikeKind = 'related' | 'lcm';

export const ADD_UNLIKE_MISTAKES = [
	'fraction-add-unlike:added-denominators',
	'fraction-add-unlike:kept-larger-den',
	'fraction-add-unlike:not-simplified',
	'fraction-add-unlike:wrong-op',
	'fraction-add-unlike:unknown'
] as const;
export type AddUnlikeMistake = (typeof ADD_UNLIKE_MISTAKES)[number];

export type AddUnlikeStory = {
	context: 'pizza' | 'tarta' | 'chocolate' | 'agua' | 'camino';
	prompt: string;
	ask: string;
};

export type AddUnlikeProblem = {
	op: AddUnlikeOp;
	a: number;
	denA: number;
	b: number;
	denB: number;
	kind: AddUnlikeKind;
	simplifyResult: boolean;
	story: AddUnlikeStory | null;
};

export type AddUnlikeAnswer = FractionValue;

export const MINUS = '\u2212'; // U+2212 real minus sign

/** Least common multiple of two positive integers. */
export function lcm(a: number, b: number): number {
	const x = Math.abs(Math.trunc(a));
	const y = Math.abs(Math.trunc(b));
	if (x === 0 || y === 0) return 0;
	return (x / gcd(x, y)) * y;
}

/** Convert both fractions to their least common denominator. */
export function commonDenominatorParts(p: AddUnlikeProblem): {
	commonDen: number;
	numA: number;
	numB: number;
	rawNum: number;
} {
	const commonDen = lcm(p.denA, p.denB);
	const numA = p.a * (commonDen / p.denA);
	const numB = p.b * (commonDen / p.denB);
	const rawNum = p.op === 'add' ? numA + numB : numA - numB;
	return { commonDen, numA, numB, rawNum };
}

export function answerOfAddUnlike(p: AddUnlikeProblem): FractionValue {
	const { commonDen, rawNum } = commonDenominatorParts(p);
	const raw: FractionValue = { num: rawNum, den: commonDen };
	return p.simplifyResult ? simplify(raw) : raw;
}

export function isCorrectAddUnlike(p: AddUnlikeProblem, answer: AddUnlikeAnswer): boolean {
	if (typeof answer !== 'object' || answer === null) return false;
	const expected = answerOfAddUnlike(p);
	return answer.num === expected.num && answer.den === expected.den;
}

export function diagnoseAddUnlike(p: AddUnlikeProblem, answer: AddUnlikeAnswer): AddUnlikeMistake {
	if (typeof answer !== 'object' || answer === null || answer.den <= 0) {
		return 'fraction-add-unlike:unknown';
	}
	const { commonDen, numA, numB, rawNum } = commonDenominatorParts(p);

	// Right value, not simplified (when irreducible form is required)
	if (p.simplifyResult && answer.num * commonDen === rawNum * answer.den && answer.den !== simplify({ num: rawNum, den: commonDen }).den) {
		return 'fraction-add-unlike:not-simplified';
	}

	// Added or subtracted numerators and denominators straight across
	const straightNum = p.op === 'add' ? p.a + p.b : p.a - p.b;
	const straightDen = p.op === 'add' ? p.denA + p.denB : p.denA - p.denB;
	if (answer.num === straightNum && (answer.den === p.denA + p.denB || (p.op === 'sub' && answer.den === Math.abs(straightDen)))) {
		return 'fraction-add-unlike:added-denominators';
	}

	// Kept larger denominator without converting the numerator(s)
	const largerDen = Math.max(p.denA, p.denB);
	if (answer.den === largerDen && answer.num === straightNum) {
		return 'fraction-add-unlike:kept-larger-den';
	}

	// Wrong operation (added instead of subtracted or vice versa)
	const wrongRaw = p.op === 'add' ? numA - numB : numA + numB;
	if (wrongRaw > 0 && answer.num * commonDen === wrongRaw * answer.den) {
		return 'fraction-add-unlike:wrong-op';
	}

	return 'fraction-add-unlike:unknown';
}

export function addUnlikeKey(p: AddUnlikeProblem): string {
	return `${p.op}:${p.a}/${p.denA},${p.b}/${p.denB}:${p.simplifyResult ? 's' : 'r'}`;
}

export function addUnlikeSpoken(p: AddUnlikeProblem): string {
	const opWord = p.op === 'add' ? 'más' : 'menos';
	return `${fractionWords(p.a, p.denA)} ${opWord} ${fractionWords(p.b, p.denB)}`;
}

const ADD_STORIES: Array<{
	context: AddUnlikeStory['context'];
	prompt: (a: number, da: number, b: number, db: number) => string;
	ask: string;
}> = [
	{
		context: 'pizza',
		prompt: (a, da, b, db) => `Marta come ${fractionWords(a, da)} de pizza y Diego come ${fractionWords(b, db)}.`,
		ask: '¿Qué fracción de pizza han comido en total? Simplifica si puedes.'
	},
	{
		context: 'tarta',
		prompt: (a, da, b, db) => `Por la mañana sirven ${fractionWords(a, da)} de tarta y por la tarde ${fractionWords(b, db)}.`,
		ask: '¿Qué fracción de tarta han servido? Escríbela irreducible.'
	},
	{
		context: 'chocolate',
		prompt: (a, da, b, db) => `Lucía toma ${fractionWords(a, da)} de una tableta de chocolate y Hugo toma ${fractionWords(b, db)}.`,
		ask: '¿Qué fracción de la tableta han tomado entre los dos?'
	},
	{
		context: 'agua',
		prompt: (a, da, b, db) => `En una jarra hay ${fractionWords(a, da)} de agua y añaden ${fractionWords(b, db)} más.`,
		ask: '¿Qué fracción de jarra está llena ahora?'
	},
	{
		context: 'camino',
		prompt: (a, da, b, db) => `Ayer recorrieron ${fractionWords(a, da)} del camino y hoy ${fractionWords(b, db)}.`,
		ask: '¿Qué fracción del camino han recorrido ya?'
	}
];

const SUB_STORIES: Array<{
	context: AddUnlikeStory['context'];
	prompt: (a: number, da: number, b: number, db: number) => string;
	ask: string;
}> = [
	{
		context: 'pizza',
		prompt: (a, da, b, db) => `Hay ${fractionWords(a, da)} de pizza y se comen ${fractionWords(b, db)}.`,
		ask: '¿Qué fracción de pizza queda? Simplifica si puedes.'
	},
	{
		context: 'tarta',
		prompt: (a, da, b, db) => `Quedan ${fractionWords(a, da)} de tarta y Pablo se lleva ${fractionWords(b, db)}.`,
		ask: '¿Qué fracción de tarta queda ahora?'
	},
	{
		context: 'chocolate',
		prompt: (a, da, b, db) => `Una tableta tiene ${fractionWords(a, da)} y Ana se come ${fractionWords(b, db)}.`,
		ask: '¿Qué fracción de chocolate queda?'
	},
	{
		context: 'agua',
		prompt: (a, da, b, db) => `Una jarra tiene ${fractionWords(a, da)} de agua y riegan con ${fractionWords(b, db)}.`,
		ask: '¿Qué fracción de jarra queda con agua?'
	},
	{
		context: 'camino',
		prompt: (a, da, b, db) => `De un camino faltaban ${fractionWords(a, da)} y ya han andado ${fractionWords(b, db)}.`,
		ask: '¿Qué fracción del camino falta todavía?'
	}
];

export function makeAddUnlikeStory(op: AddUnlikeOp, a: number, denA: number, b: number, denB: number, context: AddUnlikeStory['context']): AddUnlikeStory {
	const list = op === 'add' ? ADD_STORIES : SUB_STORIES;
	const item = list.find((s) => s.context === context) ?? list[0];
	return {
		context: item.context,
		prompt: item.prompt(a, denA, b, denB),
		ask: item.ask
	};
}

const RELATED_PAIRS: ReadonlyArray<readonly [number, number]> = [
	[2, 4],
	[2, 6],
	[2, 8],
	[3, 6],
	[3, 9],
	[4, 8],
	[5, 10],
	[4, 12],
	[3, 12]
];

const LCM_PAIRS: ReadonlyArray<readonly [number, number]> = [
	[2, 3],
	[2, 5],
	[3, 4],
	[3, 5],
	[4, 5],
	[4, 6],
	[2, 7],
	[3, 8]
];

export function generateAddUnlike(
	seed: number,
	opts: {
		op?: AddUnlikeOp;
		kind?: AddUnlikeKind;
		simplifyResult?: boolean;
		word?: boolean;
		context?: AddUnlikeStory['context'];
	} = {}
): AddUnlikeProblem {
	const r = rng(seed);
	const op: AddUnlikeOp = opts.op ?? (r() < 0.5 ? 'add' : 'sub');
	const kind: AddUnlikeKind = opts.kind ?? (r() < 0.5 ? 'related' : 'lcm');
	const simplifyResult = opts.simplifyResult ?? true;
	const pool = kind === 'related' ? RELATED_PAIRS : LCM_PAIRS;
	const [d1, d2] = pick(r, pool);
	const commonDen = lcm(d1, d2);

	const candidates: Array<{ a: number; denA: number; b: number; denB: number }> = [];
	const orderings: Array<[number, number]> = [
		[d1, d2],
		[d2, d1]
	];

	for (const [denA, denB] of orderings) {
		const mA = commonDen / denA;
		const mB = commonDen / denB;
		for (let a = 1; a < denA; a++) {
			for (let b = 1; b < denB; b++) {
				const raw = op === 'add' ? a * mA + b * mB : a * mA - b * mB;
				if (raw > 0 && raw <= commonDen) {
					candidates.push({ a, denA, b, denB });
				}
			}
		}
	}

	const chosen = pick(r, candidates);
	const contexts: AddUnlikeStory['context'][] = ['pizza', 'tarta', 'chocolate', 'agua', 'camino'];
	const story = opts.word ? makeAddUnlikeStory(op, chosen.a, chosen.denA, chosen.b, chosen.denB, opts.context ?? pick(r, contexts)) : null;

	return {
		op,
		a: chosen.a,
		denA: chosen.denA,
		b: chosen.b,
		denB: chosen.denB,
		kind,
		simplifyResult,
		story
	};
}
