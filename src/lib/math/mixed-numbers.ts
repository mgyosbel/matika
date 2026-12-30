import { fractionWords } from './fractions';
import { pick, rng } from './random';

export type MixedKind = 'to-mixed' | 'to-improper';
export type MixedVisual = 'bar' | 'circle' | 'line';
export type MixedContext = 'pizza' | 'tarta' | 'chocolate' | 'agua' | 'cinta';

export type MixedNumber = { whole: number; num: number; den: number };
export type ImproperFraction = { num: number; den: number };

export type MixedStory = {
	context: MixedContext;
	prompt: string;
	ask: string;
};

export type MixedProblem = {
	kind: MixedKind;
	whole: number;
	num: number;
	den: number;
	visual: MixedVisual;
	story?: MixedStory;
};

export type MixedAnswer = { kind: 'to-mixed'; whole: number; num: number; den: number } | { kind: 'to-improper'; num: number; den: number };

/** All Diagnosed mistake ids for `mixed-numbers` (unique across Activities). */
export const MIXED_MISTAKES = [
	'mixed-numbers:kept-improper',
	'mixed-numbers:wrong-whole',
	'mixed-numbers:wrong-remainder',
	'mixed-numbers:added-instead',
	'mixed-numbers:forgot-numerator',
	'mixed-numbers:wrong-denominator',
	'mixed-numbers:unknown'
] as const;

export type MixedMistake = (typeof MIXED_MISTAKES)[number];

export const DEFAULT_MIXED_DENS = [2, 3, 4, 5, 6, 8] as const;

export function toImproper(m: MixedNumber): ImproperFraction {
	return { num: m.whole * m.den + m.num, den: m.den };
}

export function toMixed(num: number, den: number): MixedNumber {
	return { whole: Math.floor(num / den), num: num % den, den };
}

const WHOLE_WORDS: Record<number, string> = {
	1: 'un entero',
	2: 'dos enteros',
	3: 'tres enteros',
	4: 'cuatro enteros',
	5: 'cinco enteros'
};

export function mixedWords(whole: number, num: number, den: number): string {
	const w = WHOLE_WORDS[whole] ?? `${whole} enteros`;
	return `${w} y ${fractionWords(num, den)}`;
}

export function mixedKey(p: MixedProblem): string {
	return `${p.kind}:${p.whole}:${p.num}/${p.den}:${p.visual}:${p.story ? p.story.context : 'plain'}`;
}

export function answerOfMixed(p: MixedProblem): MixedAnswer {
	if (p.kind === 'to-mixed') {
		return { kind: 'to-mixed', whole: p.whole, num: p.num, den: p.den };
	}
	const imp = toImproper(p);
	return { kind: 'to-improper', num: imp.num, den: imp.den };
}

export function isCorrectMixed(p: MixedProblem, answer: MixedAnswer): boolean {
	if (p.kind === 'to-mixed') {
		return answer.kind === 'to-mixed' && answer.whole === p.whole && answer.num === p.num && answer.den === p.den;
	}
	const expected = toImproper(p);
	return answer.kind === 'to-improper' && answer.num === expected.num && answer.den === expected.den;
}

export function diagnoseMixed(p: MixedProblem, answer: MixedAnswer): MixedMistake {
	if (answer.den !== p.den) return 'mixed-numbers:wrong-denominator';

	if (p.kind === 'to-mixed') {
		if (answer.kind !== 'to-mixed') return 'mixed-numbers:unknown';
		if (answer.whole === 0 || answer.num >= p.den) return 'mixed-numbers:kept-improper';
		if (answer.whole === p.whole && answer.num !== p.num) return 'mixed-numbers:wrong-remainder';
		if (answer.whole !== p.whole) return 'mixed-numbers:wrong-whole';
		return 'mixed-numbers:unknown';
	}

	if (answer.kind !== 'to-improper') return 'mixed-numbers:unknown';
	if (answer.num === p.whole + p.num) return 'mixed-numbers:added-instead';
	if (answer.num === p.whole * p.den) return 'mixed-numbers:forgot-numerator';
	return 'mixed-numbers:unknown';
}

function buildStory(kind: MixedKind, whole: number, num: number, den: number, context: MixedContext): MixedStory {
	const imp = toImproper({ whole, num, den });
	const impText = `${imp.num}/${imp.den}`;
	const mixText = `${whole} y ${num}/${den}`;

	switch (context) {
		case 'pizza':
			return kind === 'to-mixed'
				? {
						context,
						prompt: `En una fiesta hay ${impText} de pizza.`,
						ask: '¿Cuántas pizzas enteras y qué fracción sobra?'
					}
				: {
						context,
						prompt: `En la mesa quedan ${mixText} de pizza.`,
						ask: `¿Cuántos trozos de 1/${den} hay en total?`
					};
		case 'tarta':
			return kind === 'to-mixed'
				? {
						context,
						prompt: `Se han cortado y servido ${impText} de tarta.`,
						ask: 'Escribe esa cantidad como número mixto.'
					}
				: {
						context,
						prompt: `Hay ${mixText} de tarta para repartir.`,
						ask: 'Escribe esa cantidad como fracción impropia.'
					};
		case 'chocolate':
			return kind === 'to-mixed'
				? {
						context,
						prompt: `Martín tiene ${impText} de tableta de chocolate.`,
						ask: '¿Qué número mixto representa el chocolate?'
					}
				: {
						context,
						prompt: `Lucía compra ${mixText} de tableta de chocolate.`,
						ask: '¿Qué fracción impropia es?'
					};
		case 'agua':
			return kind === 'to-mixed'
				? {
						context,
						prompt: `Una jarra tiene ${impText} litros de agua.`,
						ask: 'Escríbelo como número mixto.'
					}
				: {
						context,
						prompt: `Una botella tiene ${mixText} litros de agua.`,
						ask: 'Escríbelo como fracción impropia.'
					};
		case 'cinta':
			return kind === 'to-mixed'
				? {
						context,
						prompt: `La cinta mide ${impText} metros.`,
						ask: '¿Qué número mixto indica su longitud?'
					}
				: {
						context,
						prompt: `La cuerda mide ${mixText} metros.`,
						ask: '¿Qué fracción impropia indica su longitud?'
					};
	}
}

export type GenerateMixedOpts = {
	kind?: MixedKind;
	dens?: readonly number[];
	maxWhole?: number;
	visual?: MixedVisual;
	word?: boolean;
	context?: MixedContext;
};

export function generateMixed(seed: number, opts: GenerateMixedOpts = {}): MixedProblem {
	const r = rng(seed);
	const kind = opts.kind ?? (r() < 0.5 ? 'to-mixed' : 'to-improper');
	const den = pick(r, opts.dens ?? DEFAULT_MIXED_DENS);
	const maxWhole = opts.maxWhole ?? 3;
	const whole = 1 + Math.floor(r() * maxWhole);
	const num = 1 + Math.floor(r() * (den - 1));
	const visual = opts.visual ?? pick(r, ['bar', 'circle', 'line'] as const);

	let story: MixedStory | undefined;
	if (opts.word) {
		const context = opts.context ?? pick(r, ['pizza', 'tarta', 'chocolate', 'agua', 'cinta'] as const);
		story = buildStory(kind, whole, num, den, context);
	}

	return { kind, whole, num, den, visual, story };
}
