import { FRACTION_DENS, fractionWords, type FractionDen, type FractionValue } from './fractions';
import { pick, rng } from './random';

export type AddSameOp = 'add' | 'sub';
export type AddSameVisual = 'bar' | 'circle';

export const ADD_SAME_MISTAKES = [
	'fraction-add-same:added-denominators',
	'fraction-add-same:wrong-op',
	'fraction-add-same:off-by-one',
	'fraction-add-same:unknown'
] as const;
export type AddSameMistake = (typeof ADD_SAME_MISTAKES)[number];

export type AddSameStory = {
	context: 'pizza' | 'tarta' | 'pan' | 'chocolate' | 'agua';
	prompt: string;
	ask: string;
};

export type AddSameProblem = {
	op: AddSameOp;
	a: number;
	b: number;
	den: number;
	visual: AddSameVisual;
	story: AddSameStory | null;
};

export type AddSameAnswer = FractionValue;

export const MINUS = '\u2212'; // U+2212 real minus sign

const ADD_CONTEXTS: Array<{
	context: AddSameStory['context'];
	prompt: (a: number, b: number, den: number) => string;
	ask: string;
}> = [
	{
		context: 'pizza',
		prompt: (a, b, d) => `Marta come ${fractionWords(a, d)} de pizza y su hermano come ${fractionWords(b, d)}.`,
		ask: '¿Qué fracción de pizza han comido entre los dos?'
	},
	{
		context: 'tarta',
		prompt: (a, b, d) => `En la merienda sirven ${fractionWords(a, d)} de tarta primero y luego ${fractionWords(b, d)} más.`,
		ask: '¿Qué fracción de tarta han servido en total?'
	},
	{
		context: 'chocolate',
		prompt: (a, b, d) => `Lucía parte una tableta de chocolate y toma ${fractionWords(a, d)}. Diego toma ${fractionWords(b, d)}.`,
		ask: '¿Qué fracción de la tableta han tomado?'
	},
	{
		context: 'pan',
		prompt: (a, b, d) => `En el bocadillo ponen ${fractionWords(a, d)} de barra de pan y en la cena usan ${fractionWords(b, d)}.`,
		ask: '¿Qué fracción de barra de pan han usado?'
	},
	{
		context: 'agua',
		prompt: (a, b, d) => `Una jarra tiene ${fractionWords(a, d)} de agua y añaden ${fractionWords(b, d)} más.`,
		ask: '¿Qué fracción de jarra está llena ahora?'
	}
];

const SUB_CONTEXTS: Array<{
	context: AddSameStory['context'];
	prompt: (a: number, b: number, den: number) => string;
	ask: string;
}> = [
	{
		context: 'pizza',
		prompt: (a, b, d) => `Hay ${fractionWords(a, d)} de pizza en la bandeja y se comen ${fractionWords(b, d)}.`,
		ask: '¿Qué fracción de pizza queda?'
	},
	{
		context: 'tarta',
		prompt: (a, b, d) => `Quedan ${fractionWords(a, d)} de tarta y Pablo se lleva ${fractionWords(b, d)}.`,
		ask: '¿Qué fracción de tarta queda ahora?'
	},
	{
		context: 'chocolate',
		prompt: (a, b, d) => `Una tableta de chocolate tiene ${fractionWords(a, d)} y Ana se come ${fractionWords(b, d)}.`,
		ask: '¿Qué fracción de chocolate queda?'
	},
	{
		context: 'pan',
		prompt: (a, b, d) => `De una barra de pan hay ${fractionWords(a, d)} y gastan ${fractionWords(b, d)} para tostadas.`,
		ask: '¿Qué fracción de barra queda?'
	},
	{
		context: 'agua',
		prompt: (a, b, d) => `Una jarra tiene ${fractionWords(a, d)} de agua y riegan las plantas con ${fractionWords(b, d)}.`,
		ask: '¿Qué fracción de jarra queda con agua?'
	}
];

export function makeAddSameStory(op: AddSameOp, a: number, b: number, den: number, context: AddSameStory['context']): AddSameStory {
	const list = op === 'add' ? ADD_CONTEXTS : SUB_CONTEXTS;
	const item = list.find((c) => c.context === context) ?? list[0];
	return {
		context: item.context,
		prompt: item.prompt(a, b, den),
		ask: item.ask
	};
}

export function answerOfAddSame(p: AddSameProblem): FractionValue {
	return {
		num: p.op === 'add' ? p.a + p.b : p.a - p.b,
		den: p.den
	};
}

export function isCorrectAddSame(p: AddSameProblem, answer: AddSameAnswer): boolean {
	if (typeof answer !== 'object' || answer === null) return false;
	const expected = answerOfAddSame(p);
	return answer.num === expected.num && answer.den === expected.den;
}

export function diagnoseAddSame(p: AddSameProblem, answer: AddSameAnswer): AddSameMistake {
	if (typeof answer !== 'object' || answer === null) return 'fraction-add-same:unknown';
	const expected = answerOfAddSame(p);
	const addedDen = p.den + p.den;
	const subbedDen = p.den - p.den;
	if (answer.num === expected.num && (answer.den === addedDen || (p.op === 'sub' && answer.den === subbedDen))) {
		return 'fraction-add-same:added-denominators';
	}
	if (answer.den === p.den) {
		const wrongOpNum = p.op === 'add' ? p.a - p.b : p.a + p.b;
		if (wrongOpNum !== expected.num && answer.num === wrongOpNum) {
			return 'fraction-add-same:wrong-op';
		}
		if (Math.abs(answer.num - expected.num) === 1) {
			return 'fraction-add-same:off-by-one';
		}
	}
	return 'fraction-add-same:unknown';
}

export function addSameKey(p: AddSameProblem): string {
	return `${p.op}:${p.a}-${p.b}/${p.den}`;
}

export function addSameSpoken(p: AddSameProblem): string {
	const opWord = p.op === 'add' ? 'más' : 'menos';
	return `${fractionWords(p.a, p.den)} ${opWord} ${fractionWords(p.b, p.den)}`;
}

export function generateAddSame(
	seed: number,
	opts: {
		op?: AddSameOp;
		dens?: readonly FractionDen[];
		visual?: AddSameVisual;
		word?: boolean;
		context?: AddSameStory['context'];
	} = {}
): AddSameProblem {
	const r = rng(seed);
	const op: AddSameOp = opts.op ?? (r() < 0.5 ? 'add' : 'sub');
	const den = pick(r, opts.dens ?? FRACTION_DENS);
	const visual: AddSameVisual = opts.visual ?? (r() < 0.5 ? 'bar' : 'circle');

	let a: number;
	let b: number;
	if (op === 'add') {
		a = 1 + Math.floor(r() * Math.max(1, den - 1));
		const maxB = Math.max(1, den - a);
		b = 1 + Math.floor(r() * maxB);
	} else {
		a = 2 + Math.floor(r() * Math.max(1, den - 1));
		b = 1 + Math.floor(r() * (a - 1));
	}

	const contexts: AddSameStory['context'][] = ['pizza', 'tarta', 'pan', 'chocolate', 'agua'];
	const story = opts.word ? makeAddSameStory(op, a, b, den, opts.context ?? pick(r, contexts)) : null;

	return { op, a, b, den, visual, story };
}
