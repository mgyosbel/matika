import { between, rng } from './random';

/**
 * Monedas y billetes (M6): euro coins and notes, counted and made up. Every amount is a whole number
 * of céntimos, and so is the money Activity's answer: a chosen amount, the purse chosen (by its
 * value) or the total of the coins put together.
 */

export const COINS = [1, 2, 5, 10, 20, 50, 100, 200] as const;
export const NOTES = [500, 1000, 2000, 5000] as const;
export const PIECES: readonly number[] = [...COINS, ...NOTES];

export type MoneyProblem =
	/** One coin or note; choose its value. */
	| { type: 'name'; value: number; options: number[] }
	/** A handful of coins and notes; choose how much money there is. */
	| { type: 'count'; pieces: number[]; options: number[] }
	/** Two purses; choose the one with more money (the answer is its value). */
	| { type: 'compare'; purses: [number[], number[]] }
	/** An amount; tap coins from the tray to make it up (the answer is their total). */
	| { type: 'make'; target: number; tray: readonly number[] };

export type MoneyType = MoneyProblem['type'];

export const MONEY_MISTAKES = [
	'money:counted-pieces',
	'money:units',
	'money:skipped',
	'money:miscount',
	'money:value',
	'money:too-much',
	'money:too-little'
] as const;
export type MoneyMistake = (typeof MONEY_MISTAKES)[number];

const NBSP = '\u00a0';

export const isCoin = (v: number) => v <= 200;
export const total = (pieces: readonly number[]) => pieces.reduce((a, b) => a + b, 0);

/**
 * An amount in Spain's notation (ADR 0001): «2,50 €» with a decimal comma and a no-break space
 * before €, or «50 céntimos» under a euro.
 */
export function formatMoney(c: number): string {
	if (c < 100) return `${c}${NBSP}${c === 1 ? 'céntimo' : 'céntimos'}`;
	const e = Math.floor(c / 100);
	const r = c % 100;
	return `${e}${r ? ',' + String(r).padStart(2, '0') : ''}${NBSP}€`;
}

const euros = (e: number) => `${e} ${e === 1 ? 'euro' : 'euros'}`;
const cents = (c: number) => `${c} ${c === 1 ? 'céntimo' : 'céntimos'}`;

/** An amount in words: «1 euro», «2 euros con 50 céntimos», «1 céntimo». */
export function moneyWords(c: number): string {
	const e = Math.floor(c / 100);
	const r = c % 100;
	if (!e) return cents(r);
	return r ? `${euros(e)} con ${cents(r)}` : euros(e);
}

/** «moneda de 1 euro», «billete de 5 euros». */
export const pieceName = (v: number) => `${isCoin(v) ? 'moneda' : 'billete'} de ${moneyWords(v)}`;

/** Fewest pieces from the tray that make up the amount, biggest first. */
export function makeExample(target: number, tray: readonly number[]): number[] {
	const out: number[] = [];
	let left = target;
	for (const v of [...tray].sort((a, b) => b - a))
		while (left >= v) {
			out.push(v);
			left -= v;
		}
	return out;
}

/** The value of each purse with every céntimo taken for a euro. */
const asEuros = (pieces: readonly number[]) => total(pieces.map((v) => (isCoin(v) && v < 100 ? v * 100 : v)));

export function rightAnswer(p: MoneyProblem): number {
	switch (p.type) {
		case 'name':
			return p.value;
		case 'count':
			return total(p.pieces);
		case 'compare':
			return Math.max(...p.purses.map(total));
		case 'make':
			return p.target;
	}
}

export const isCorrectMoney = (p: MoneyProblem, answer: number) => answer === rightAnswer(p);

export function diagnoseMoney(p: MoneyProblem, answer: number): MoneyMistake {
	switch (p.type) {
		case 'name':
			return answer === p.value * 100 || answer * 100 === p.value ? 'money:units' : 'money:value';
		case 'count': {
			const n = p.pieces.length;
			if (answer === n || answer === n * 100) return 'money:counted-pieces';
			if (answer === asEuros(p.pieces) || answer * 100 === total(p.pieces)) return 'money:units';
			if (p.pieces.some((v) => answer === total(p.pieces) - v)) return 'money:skipped';
			return 'money:miscount';
		}
		case 'compare': {
			const chosen = p.purses.find((x) => total(x) === answer) ?? [];
			const other = p.purses.find((x) => x !== chosen) ?? [];
			if (chosen.length > other.length) return 'money:counted-pieces';
			if (asEuros(chosen) > asEuros(other)) return 'money:units';
			return 'money:miscount';
		}
		case 'make':
			if (answer === p.target * 100) return 'money:units';
			return answer > p.target ? 'money:too-much' : 'money:too-little';
	}
}

/** The first wrong value and one more at random, distinct, shuffled with the right one. */
function pickOptions(r: () => number, right: number, wrongs: number[]): number[] {
	const unique = wrongs.filter((x, i) => x > 0 && x !== right && wrongs.indexOf(x) === i);
	const out = [right, unique[0], unique[1 + between(r, 0, unique.length - 2)]];
	for (let i = out.length - 1; i > 0; i--) {
		const j = between(r, 0, i);
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

const pick = <T>(r: () => number, xs: readonly T[]) => xs[between(r, 0, xs.length - 1)];

function handful(r: () => number, pieces: readonly number[], [lo, hi]: readonly [number, number], max: number, exact?: number): number[] {
	for (let tries = 0; ; tries++) {
		const n = between(r, lo, hi);
		const out = Array.from({ length: n }, () => pick(r, pieces));
		const t = total(out);
		if (exact ? t === exact : t <= max || tries > 500) return out;
	}
}

export type MoneySpec =
	| { type: 'name'; values: readonly number[] }
	| { type: 'count'; pieces: readonly number[]; count: readonly [number, number]; max: number; exact?: number }
	| { type: 'compare'; pieces: readonly number[]; count: readonly [number, number]; max: number }
	| { type: 'make'; min: number; max: number; step: number; tray: readonly number[] };

export function generateMoney(seed: number, spec: MoneySpec): MoneyProblem {
	const r = rng(seed);
	switch (spec.type) {
		case 'name': {
			const value = pick(r, spec.values);
			const i = PIECES.indexOf(value);
			const other = value < 100 ? value * 100 : value % 100 === 0 && value <= 5000 && value >= 100 ? value / 100 : 0;
			const near = [PIECES[i + 1], PIECES[i - 1], PIECES[i + 2], PIECES[i - 2]].filter((v) => v !== undefined);
			const wrongs = PIECES.includes(other) ? [other, ...near] : near;
			return { type: 'name', value, options: pickOptions(r, value, wrongs) };
		}
		case 'count': {
			const pieces = handful(r, spec.pieces, spec.count, spec.max, spec.exact);
			const t = total(pieces);
			const n = pieces.length;
			const wrongs = [
				asEuros(pieces) !== t ? asEuros(pieces) : t * 100,
				...pieces.map((v) => t - v),
				t < 100 ? n : n * 100,
				t + 10,
				t - 10
			];
			return { type: 'count', pieces, options: pickOptions(r, t, wrongs) };
		}
		case 'compare': {
			for (;;) {
				const a = handful(r, spec.pieces, spec.count, spec.max);
				const b = handful(r, spec.pieces, spec.count, spec.max);
				if (total(a) === total(b)) continue;
				const [rich, poor] = total(a) > total(b) ? [a, b] : [b, a];
				// Mostly the richer purse has fewer pieces, so counting pieces gives the wrong answer.
				if (rich.length >= poor.length && r() < 0.85) continue;
				return { type: 'compare', purses: r() < 0.5 ? [rich, poor] : [poor, rich] };
			}
		}
		case 'make': {
			const target = between(r, Math.ceil(spec.min / spec.step), Math.floor(spec.max / spec.step)) * spec.step;
			return { type: 'make', target, tray: spec.tray };
		}
	}
}
