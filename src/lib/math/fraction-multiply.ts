import { fractionWords } from './fractions';
import { pick, rng } from './random';

export const MULTIPLY_MISTAKES = [
	'fraction-multiply:multiplied-whole-both',
	'fraction-multiply:added-instead',
	'fraction-multiply:kept-denominator',
	'fraction-multiply:not-simplified',
	'fraction-multiply:wrong-numerator',
	'fraction-multiply:wrong-denominator',
	'fraction-multiply:unknown'
] as const;
export type MultiplyMistake = (typeof MULTIPLY_MISTAKES)[number];

export type MultiplyAnswer = { num: number; den: number };

export type MultiplyStory = {
	prompt: string;
	ask: string;
};

export type MultiplyWholeProblem = {
	type: 'whole';
	whole: number;
	num: number;
	den: number;
	simplify: boolean;
	story: MultiplyStory | null;
};

export type MultiplyFractionProblem = {
	type: 'fraction';
	a: number;
	b: number;
	c: number;
	d: number;
	simplify: boolean;
	story: MultiplyStory | null;
};

export type MultiplyProblem = MultiplyWholeProblem | MultiplyFractionProblem;

export function gcd(a: number, b: number): number {
	let x = Math.abs(a);
	let y = Math.abs(b);
	while (y !== 0) {
		const t = y;
		y = x % y;
		x = t;
	}
	return x || 1;
}

export function reduceFraction(num: number, den: number): MultiplyAnswer {
	const g = gcd(num, den);
	return { num: num / g, den: den / g };
}

export function rawProduct(p: MultiplyProblem): MultiplyAnswer {
	if (p.type === 'whole') return { num: p.whole * p.num, den: p.den };
	return { num: p.a * p.c, den: p.b * p.d };
}

export function answerOfMultiply(p: MultiplyProblem): MultiplyAnswer {
	const raw = rawProduct(p);
	return p.simplify ? reduceFraction(raw.num, raw.den) : raw;
}

export function multiplyKey(p: MultiplyProblem): string {
	if (p.type === 'whole') return `w:${p.whole}x${p.num}/${p.den}:${p.simplify ? 's' : 'r'}:${p.story ? 't' : 'n'}`;
	return `f:${p.a}/${p.b}x${p.c}/${p.d}:${p.simplify ? 's' : 'r'}:${p.story ? 't' : 'n'}`;
}

export function isCorrectMultiply(p: MultiplyProblem, answer: MultiplyAnswer | null): boolean {
	if (!answer) return false;
	const expected = answerOfMultiply(p);
	return answer.num === expected.num && answer.den === expected.den;
}

export function diagnoseMultiply(p: MultiplyProblem, answer: MultiplyAnswer | null): MultiplyMistake {
	if (!answer) return 'fraction-multiply:unknown';
	const expected = answerOfMultiply(p);
	const raw = rawProduct(p);

	if (p.simplify && answer.den > 0 && answer.num * expected.den === expected.num * answer.den) {
		return 'fraction-multiply:not-simplified';
	}
	if (p.type === 'whole' && answer.num === p.whole * p.num && answer.den === p.whole * p.den) {
		return 'fraction-multiply:multiplied-whole-both';
	}
	if (p.type === 'whole' && answer.num === p.whole + p.num && answer.den === p.den) {
		return 'fraction-multiply:added-instead';
	}
	if (p.type === 'fraction') {
		if (p.b === p.d && answer.num === p.a * p.c && answer.den === p.b) {
			return 'fraction-multiply:kept-denominator';
		}
		if (answer.num === p.a + p.c && (answer.den === p.b + p.d || answer.den === p.b)) {
			return 'fraction-multiply:added-instead';
		}
	}
	if (answer.den === expected.den || answer.den === raw.den) {
		return 'fraction-multiply:wrong-numerator';
	}
	if (answer.num === expected.num || answer.num === raw.num) {
		return 'fraction-multiply:wrong-denominator';
	}
	return 'fraction-multiply:unknown';
}

export function multiplySpoken(p: MultiplyProblem): string {
	if (p.type === 'whole') {
		return `${p.whole} por ${fractionWords(p.num, p.den)}`;
	}
	return `${fractionWords(p.a, p.b)} por ${fractionWords(p.c, p.d)}`;
}

const WHOLE_STORIES: Array<(w: number, frac: string) => MultiplyStory> = [
	(w, frac) => ({
		prompt: `En una receta se usan ${frac} de taza de harina por cada bizcocho. Haces ${w} bizcochos.`,
		ask: '¿Qué fracción de taza de harina necesitas en total?'
	}),
	(w, frac) => ({
		prompt: `Cada botella contiene ${frac} de litro de zumo. Tienes ${w} botellas iguales.`,
		ask: '¿Cuántos litros de zumo tienes en total?'
	}),
	(w, frac) => ({
		prompt: `Un paso de un robot mide ${frac} de metro. Da ${w} pasos iguales.`,
		ask: '¿Cuántos metros avanza en total?'
	})
];

const FRACTION_STORIES: Array<(f1: string, f2: string) => MultiplyStory> = [
	(f1, f2) => ({
		prompt: `En un huerto se ha plantado ${f1} del terreno. De esa parte, ${f2} son tomates.`,
		ask: '¿Qué fracción del huerto tiene tomates?'
	}),
	(f1, f2) => ({
		prompt: `Queda ${f1} de una tableta de chocolate. Te comes ${f2} de lo que queda.`,
		ask: '¿Qué fracción de la tableta entera te has comido?'
	})
];

export type GenerateMultiplyOptions = {
	type: 'whole' | 'fraction';
	simplify?: boolean;
	word?: boolean;
};

export function generateMultiply(seed: number, opts: GenerateMultiplyOptions): MultiplyProblem {
	const rand = rng(seed);
	const simplify = opts.simplify ?? false;

	if (opts.type === 'whole') {
		const wholePool = [2, 3, 4];
		const denPool = simplify ? [4, 6, 8] : [3, 4, 5, 6, 7];
		for (let tries = 0; tries < 50; tries++) {
			const whole = pick(rand, wholePool);
			const den = pick(rand, denPool);
			const num = 1 + Math.floor(rand() * (den - 1));
			const g = gcd(whole * num, den);
			if (simplify && g <= 1) continue;
			if (!simplify && g > 1) continue;
			const story = opts.word ? pick(rand, WHOLE_STORIES)(whole, fractionWords(num, den)) : null;
			return { type: 'whole', whole, num, den, simplify, story };
		}
		return {
			type: 'whole',
			whole: 2,
			num: 1,
			den: simplify ? 4 : 5,
			simplify,
			story: opts.word ? WHOLE_STORIES[0](2, fractionWords(1, simplify ? 4 : 5)) : null
		};
	}

	const denPool = [2, 3, 4, 5];
	for (let tries = 0; tries < 80; tries++) {
		const b = pick(rand, denPool);
		const d = pick(rand, denPool);
		const a = 1 + Math.floor(rand() * (b - 1));
		const c = 1 + Math.floor(rand() * (d - 1));
		const g = gcd(a * c, b * d);
		if (simplify && g <= 1) continue;
		if (!simplify && g > 1) continue;
		const story = opts.word ? pick(rand, FRACTION_STORIES)(fractionWords(a, b), fractionWords(c, d)) : null;
		return { type: 'fraction', a, b, c, d, simplify, story };
	}
	return {
		type: 'fraction',
		a: simplify ? 2 : 1,
		b: 3,
		c: simplify ? 3 : 2,
		d: simplify ? 4 : 5,
		simplify,
		story: opts.word ? FRACTION_STORIES[0](fractionWords(simplify ? 2 : 1, 3), fractionWords(simplify ? 3 : 2, simplify ? 4 : 5)) : null
	};
}
