import { pick, rng } from './random';

const int = (rand: () => number, min: number, max: number): number => min + Math.floor(rand() * (max - min + 1));

function shuffle<T>(arr: readonly T[], rand: () => number): T[] {
	const out = [...arr];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

export type Colour = 'roja' | 'azul' | 'verde' | 'amarilla';
export const COLOURS: readonly Colour[] = ['roja', 'azul', 'verde', 'amarilla'];

export const PLURAL: Record<Colour, string> = {
	roja: 'rojas',
	azul: 'azules',
	verde: 'verdes',
	amarilla: 'amarillas'
};

export const COLOUR_HEX: Record<Colour, string> = {
	roja: '#d9534f',
	azul: '#2e6f95',
	verde: '#3c9d5b',
	amarilla: '#e6b800'
};

export type Counts = Record<Colour, number>;

export interface Fraction {
	num: number;
	den: number;
}

export type DieTarget = 'par' | 'impar' | 'mayor' | 'menor' | 'exact';

export type Source =
	{ kind: 'spinner'; counts: Counts } | { kind: 'bag'; counts: Counts } | { kind: 'die'; sides: number; target: DieTarget; threshold?: number };

export type ProbabilityProblem =
	| { type: 'compare'; source: Exclude<Source, { kind: 'die' }>; first: Colour; second: Colour }
	| { type: 'fraction'; source: Source; target: Colour | 'die'; options: [Fraction, Fraction, Fraction, Fraction] }
	| { type: 'word'; story: string; source: Source; ask: 'compare'; first: Colour; second: Colour }
	| {
			type: 'word';
			story: string;
			source: Source;
			ask: 'fraction';
			target: Colour | 'die';
			options: [Fraction, Fraction, Fraction, Fraction];
	  };

export const PROBABILITY_MISTAKES = [
	'probability:flipped-fraction',
	'probability:wrong-total',
	'probability:complement',
	'probability:wrong-compare',
	'probability:missed-equal',
	'probability:wrong-equal',
	'probability:other'
] as const;

export type ProbabilityMistake = (typeof PROBABILITY_MISTAKES)[number];

export const emptyCounts = (): Counts => ({ roja: 0, azul: 0, verde: 0, amarilla: 0 });

export function encodeFraction(num: number, den: number): number {
	return num * 100 + den;
}

export function decodeFraction(code: number): Fraction {
	const den = code % 100;
	const num = Math.floor(code / 100);
	return { num, den };
}

export function formatFraction(f: Fraction): string {
	return `${f.num}/${f.den}`;
}

export function totalOf(source: Source): number {
	if (source.kind === 'die') return source.sides;
	return source.counts.roja + source.counts.azul + source.counts.verde + source.counts.amarilla;
}

export function favorableOf(source: Source, target: Colour | 'die'): number {
	if (source.kind === 'die') {
		const s = source.sides;
		const t = source.threshold ?? 1;
		switch (source.target) {
			case 'par':
				return Math.floor(s / 2);
			case 'impar':
				return Math.ceil(s / 2);
			case 'mayor':
				return Math.max(0, s - t);
			case 'menor':
				return Math.max(0, t - 1);
			case 'exact':
				return 1;
		}
	}
	if (target === 'die') return 0;
	return source.counts[target];
}

export function dieTargetText(source: Extract<Source, { kind: 'die' }>): string {
	switch (source.target) {
		case 'par':
			return 'un número par';
		case 'impar':
			return 'un número impar';
		case 'mayor':
			return `un número mayor que ${source.threshold}`;
		case 'menor':
			return `un número menor que ${source.threshold}`;
		case 'exact':
			return `el número ${source.threshold}`;
	}
}

export function countText(c: Colour, n: number): string {
	return `${n} ${n === 1 ? c : PLURAL[c]}`;
}

export function countsSummary(counts: Counts): string {
	const parts = COLOURS.filter((c) => counts[c] > 0).map((c) => countText(c, counts[c]));
	if (parts.length <= 1) return parts[0] ?? '';
	return `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}`;
}

export function answerOf(p: ProbabilityProblem): number {
	if (p.type === 'compare' || (p.type === 'word' && p.ask === 'compare')) {
		if (p.source.kind === 'die') return 2;
		const a = p.source.counts[p.first];
		const b = p.source.counts[p.second];
		if (a > b) return 0;
		if (b > a) return 1;
		return 2;
	}
	const fav = favorableOf(p.source, p.target);
	const tot = totalOf(p.source);
	return encodeFraction(fav, tot);
}

export function diagnoseProbability(p: ProbabilityProblem, answer: number): ProbabilityMistake {
	const right = answerOf(p);
	if (p.type === 'compare' || (p.type === 'word' && p.ask === 'compare')) {
		if (right === 2 && answer !== 2) return 'probability:missed-equal';
		if (right !== 2 && answer === 2) return 'probability:wrong-equal';
		if (right !== answer) return 'probability:wrong-compare';
		return 'probability:other';
	}
	const fav = favorableOf(p.source, p.target);
	const tot = totalOf(p.source);
	const chosen = decodeFraction(answer);
	if (chosen.num === tot && chosen.den === fav) return 'probability:flipped-fraction';
	if (chosen.num === tot - fav && chosen.den === tot) return 'probability:complement';
	if (chosen.den !== tot) return 'probability:wrong-total';
	return 'probability:other';
}

function buildFractionOptions(rand: () => number, fav: number, tot: number): [Fraction, Fraction, Fraction, Fraction] {
	const correct: Fraction = { num: fav, den: tot };
	const other = tot - fav;
	const candidates: Fraction[] = [
		{ num: other, den: tot },
		{ num: tot, den: Math.max(1, fav) },
		{ num: fav, den: Math.max(1, other) },
		{ num: Math.min(tot, fav + 1), den: tot },
		{ num: Math.max(0, fav - 1), den: tot },
		{ num: fav, den: tot + 1 },
		{ num: Math.max(1, fav), den: Math.max(2, tot - 1) }
	];

	const seen = new Set<string>([`${correct.num}/${correct.den}`]);
	const distractors: Fraction[] = [];
	for (const c of candidates) {
		const key = `${c.num}/${c.den}`;
		if (c.num >= 0 && c.den >= 1 && !seen.has(key)) {
			seen.add(key);
			distractors.push(c);
		}
		if (distractors.length === 3) break;
	}
	return shuffle([correct, ...distractors], rand) as [Fraction, Fraction, Fraction, Fraction];
}

export function generateCompare(seed: number, kind: 'bag' | 'spinner', equal = false): Extract<ProbabilityProblem, { type: 'compare' }> {
	const rand = rng(seed);
	const chosen = shuffle([...COLOURS], rand);
	const first = chosen[0];
	const second = chosen[1];
	const third = chosen[2];
	const counts = emptyCounts();

	if (equal) {
		const n = int(rand, 2, 4);
		counts[first] = n;
		counts[second] = n;
		if (rand() < 0.5) counts[third] = int(rand, 1, 3);
	} else {
		const big = int(rand, 3, 5);
		const small = int(rand, 1, big - 1);
		if (rand() < 0.5) {
			counts[first] = big;
			counts[second] = small;
		} else {
			counts[first] = small;
			counts[second] = big;
		}
		if (rand() < 0.45) counts[third] = int(rand, 1, 2);
	}

	return {
		type: 'compare',
		source: { kind, counts },
		first,
		second
	};
}

export function generateFraction(seed: number, kind: 'bag' | 'spinner' | 'die'): Extract<ProbabilityProblem, { type: 'fraction' }> {
	const rand = rng(seed);
	if (kind === 'die') {
		const target = pick(rand, ['par', 'impar', 'mayor', 'menor', 'exact'] as const);
		const sides = 6;
		const threshold = target === 'mayor' ? int(rand, 2, 4) : target === 'menor' ? int(rand, 3, 5) : int(rand, 1, 6);
		const source: Extract<Source, { kind: 'die' }> =
			target === 'par' || target === 'impar' ? { kind: 'die', sides, target } : { kind: 'die', sides, target, threshold };
		const fav = favorableOf(source, 'die');
		return {
			type: 'fraction',
			source,
			target: 'die',
			options: buildFractionOptions(rand, fav, sides)
		};
	}

	const chosen = shuffle([...COLOURS], rand);
	const target = chosen[0];
	const other1 = chosen[1];
	const other2 = chosen[2];
	const counts = emptyCounts();
	counts[target] = int(rand, 1, 4);
	counts[other1] = int(rand, 1, 4);
	if (rand() < 0.6) counts[other2] = int(rand, 1, 3);
	const source: Exclude<Source, { kind: 'die' }> = { kind, counts };
	const tot = totalOf(source);
	const fav = favorableOf(source, target);
	return {
		type: 'fraction',
		source,
		target,
		options: buildFractionOptions(rand, fav, tot)
	};
}

const NAMES = ['Lucía', 'Mateo', 'Sofía', 'Diego', 'Valentina', 'Leo'];

export function generateWord(seed: number, ask: 'compare' | 'fraction'): Extract<ProbabilityProblem, { type: 'word' }> {
	const rand = rng(seed);
	const name = pick(rand, NAMES);
	if (ask === 'compare') {
		const base = generateCompare(seed + 17, rand() < 0.5 ? 'bag' : 'spinner', rand() < 0.35);
		const noun = base.source.kind === 'bag' ? 'una bolsa con canicas' : 'una ruleta con sectores';
		const story = `${name} tiene ${noun}: ${countsSummary(base.source.counts)}. ¿Qué es más probable que salga al azar?`;
		return {
			type: 'word',
			story,
			source: base.source,
			ask: 'compare',
			first: base.first,
			second: base.second
		};
	}

	const kind = pick(rand, ['bag', 'spinner', 'die'] as const);
	const base = generateFraction(seed + 31, kind);
	let story: string;
	if (base.source.kind === 'die') {
		story = `${name} lanza un dado de 6 caras. ¿Cuál es la probabilidad de sacar ${dieTargetText(base.source)}?`;
	} else if (base.source.kind === 'bag') {
		const t = base.target as Colour;
		story = `En una bolsa de ${name} hay ${countsSummary(base.source.counts)}. ¿Qué fracción representa la probabilidad de sacar una canica ${t}?`;
	} else {
		const t = base.target as Colour;
		story = `${name} gira una ruleta con ${countsSummary(base.source.counts)}. ¿Qué fracción representa la probabilidad de que salga ${t}?`;
	}
	return {
		type: 'word',
		story,
		source: base.source,
		ask: 'fraction',
		target: base.target,
		options: base.options
	};
}
