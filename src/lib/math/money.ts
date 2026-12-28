import { between, rng } from './random';

/**
 * Monedas y billetes (M6) and Pagar y dar la vuelta (M7): euro coins and notes, counted, made up, paid
 * with and given back as change. Every amount is a whole number of céntimos. The money Activity's
 * answer is a number (a chosen amount, the purse chosen by its value, 1 or 0 for yes or no, or the
 * total of the coins put together in M6), or, when M7 asks to pay or to give change with coins, the
 * coins and notes themselves.
 */

export const COINS = [1, 2, 5, 10, 20, 50, 100, 200] as const;
/** The céntimo coins. */
export const CENTS = COINS.slice(0, 6);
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
	| { type: 'make'; target: number; tray: readonly number[] }
	/** M7: a price and a purse; is there enough money to pay? (the answer is 1 for yes, 0 for no). */
	| { type: 'enough'; price: number; purse: number[]; story?: Story }
	/** M7: a price; tap coins and notes to pay it exactly, with the fewest pieces if `fewest` (the answer is the pieces). */
	| { type: 'pay'; price: number; tray: readonly number[]; fewest?: true }
	/** M7: a price paid with `paid`; tap coins to give the change, counting up from the price (the answer is the pieces). */
	| { type: 'count-up'; price: number; paid: number; tray: readonly number[] }
	/** M7: a price paid with `paid`; choose the change, worked out in columns or in a shopping story. */
	| { type: 'change'; price: number; paid: number; options: number[]; method: 'column' | 'story'; story?: Story };

/** M7: a shopping story, SHOPS[shop].items[item]. */
export type Story = { shop: number; item: number };

/** The answer: a number, or the coins and notes put together on M7's paying and change problems. */
export type MoneyAnswer = number | number[];

export type MoneyType = MoneyProblem['type'];

export const MONEY_MISTAKES = [
	'money:counted-pieces',
	'money:units',
	'money:skipped',
	'money:miscount',
	'money:value',
	'money:too-much',
	'money:too-little',
	/** M7: the change worked out from the wrong amount (the price itself, the price plus the payment, or another note). */
	'money:wrong-amount',
	/** M7: only the euros taken into account, the céntimos dropped. */
	'money:forgot-cents',
	/** M7: counting up the change stopped one coin short of the amount paid. */
	'money:one-short',
	/** M7: less money than the price, as a payment or as «there is enough». */
	'money:paid-less',
	/** M7: an exact payment, but not with the fewest pieces when they were asked for. */
	'money:not-fewest'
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

/**
 * The fewest pieces that make the amount, biggest first, found by searching every amount up to it
 * (not by assuming that biggest-first is best); null when the pieces can't make it.
 */
export function fewestPieces(amount: number, pieces: readonly number[] = PIECES): number[] | null {
	const best: (number | null)[] = [0];
	const last: number[] = [0];
	for (let a = 1; a <= amount; a++) {
		best.push(null);
		last.push(0);
		for (const v of pieces) {
			const b = v <= a ? best[a - v] : null;
			if (b !== null && (best[a] === null || b + 1 < best[a]! || (b + 1 === best[a] && v > last[a]))) {
				best[a] = b + 1;
				last[a] = v;
			}
		}
	}
	if (best[amount] === null) return null;
	const out: number[] = [];
	for (let a = amount; a > 0; a -= last[a]) out.push(last[a]);
	return out.sort((x, y) => y - x);
}

/** The change: what was paid minus the price. */
export const changeOf = (price: number, paid: number) => paid - price;

/** Round amounts to count up to, smallest first: the next 10 céntimos, 50 céntimos, euro, and so on. */
const LANDMARKS = [10, 50, 100, 500, 1000, 2000, 5000];

/**
 * Counting up the change from the price to what was paid: up to the next round amount at each
 * landmark, then on to the amount paid, one coin or note per hop. Lands exactly on `paid`.
 */
export function countUp(price: number, paid: number, pieces: readonly number[] = PIECES): { coin: number; to: number }[] {
	const out: { coin: number; to: number }[] = [];
	let at = price;
	const hop = (to: number) => {
		for (const coin of fewestPieces(to - at, pieces) ?? []) {
			at += coin;
			out.push({ coin, to: at });
		}
	};
	for (const l of LANDMARKS) {
		const next = Math.ceil(at / l) * l;
		if (next > paid) break;
		if (next > at) hop(next);
	}
	if (at < paid) hop(paid);
	return out;
}

/** True when a − b in columns needs no borrowing from a zero (that is S7b) and isn't negative: S7a's column method. */
export function fitsColumn(a: number, b: number): boolean {
	if (b > a) return false;
	const top = String(a).split('').reverse().map(Number);
	const bottom = String(b).split('').reverse().map(Number);
	let borrow = 0;
	for (let i = 0; i < top.length; i++) {
		const d = top[i] - borrow;
		const need = bottom[i] ?? 0;
		if (d < need) {
			if (!top[i + 1]) return false;
			borrow = 1;
		} else borrow = 0;
	}
	return true;
}

/** M7's shops, with items at realistic prices (in céntimos, from min to max). */
export const SHOPS = [
	{
		name: 'la panadería',
		items: [
			{ name: 'una barra de pan', min: 60, max: 120 },
			{ name: 'un cruasán', min: 90, max: 160 },
			{ name: 'una bolsa de magdalenas', min: 180, max: 340 },
			{ name: 'una tarta pequeña', min: 650, max: 1500 }
		]
	},
	{
		name: 'el quiosco',
		items: [
			{ name: 'un sobre de cromos', min: 100, max: 150 },
			{ name: 'un tebeo', min: 250, max: 550 },
			{ name: 'una revista', min: 300, max: 650 },
			{ name: 'una caja de lápices', min: 150, max: 400 }
		]
	},
	{
		name: 'el mercado',
		items: [
			{ name: 'un kilo de manzanas', min: 150, max: 290 },
			{ name: 'un melón', min: 200, max: 450 },
			{ name: 'una caja de fresas', min: 200, max: 400 },
			{ name: 'un pollo', min: 600, max: 1200 }
		]
	}
] as const;

/** The value of each purse with every céntimo taken for a euro. */
const asEuros = (pieces: readonly number[]) => total(pieces.map((v) => (isCoin(v) && v < 100 ? v * 100 : v)));

/** The right number answer; for M7's paying and change problems, the total the pieces must make. */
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
		case 'enough':
			return total(p.purse) >= p.price ? 1 : 0;
		case 'pay':
			return p.price;
		case 'count-up':
		case 'change':
			return changeOf(p.price, p.paid);
	}
}

/** The fewest pieces that pay the price from the tray. */
export const fewestPay = (p: Extract<MoneyProblem, { type: 'pay' }>) => fewestPieces(p.price, p.tray) ?? [];

const valueOf = (a: MoneyAnswer) => (Array.isArray(a) ? total(a) : a);

export function isCorrectMoney(p: MoneyProblem, answer: MoneyAnswer): boolean {
	if (valueOf(answer) !== rightAnswer(p)) return false;
	return p.type === 'pay' && p.fewest ? Array.isArray(answer) && answer.length === fewestPay(p).length : true;
}

/** Amounts the change might wrongly be taken from: the price, the payment, both added, or another note or coin. */
function wrongAmounts(price: number, paid: number): number[] {
	const others = [100, 200, 500, 1000, 2000, 5000].filter((n) => n > price && n !== paid).map((n) => n - price);
	return [price, paid, price + paid, ...others].filter((v) => v !== paid - price);
}

/** Change with the céntimos dropped: the euros of the change alone, or the euros paid minus the euros of the price. */
function withoutCents(price: number, paid: number): number[] {
	const c = paid - price;
	if (c % 100 === 0) return [];
	return [c - (c % 100), (Math.floor(paid / 100) - Math.floor(price / 100)) * 100].filter((v) => v > 0);
}

/**
 * A wrong answer's mistake. On M7's change problems the precedence is: céntimos forgotten, then the
 * wrong amount, then (counting up with coins) one coin short, too much, too little, or else a slip.
 */
export function diagnoseMoney(p: MoneyProblem, answer: MoneyAnswer): MoneyMistake {
	if (p.type === 'pay') {
		const t = valueOf(answer);
		if (t === p.price) return 'money:not-fewest';
		if (p.price % 100 && p.price >= 100 && t === p.price - (p.price % 100)) return 'money:forgot-cents';
		return t < p.price ? 'money:paid-less' : 'money:too-much';
	}
	if (p.type === 'enough') return answer === 1 ? 'money:paid-less' : 'money:miscount';
	if (p.type === 'count-up' || p.type === 'change') {
		const t = valueOf(answer);
		const c = changeOf(p.price, p.paid);
		if (withoutCents(p.price, p.paid).includes(t)) return 'money:forgot-cents';
		if (wrongAmounts(p.price, p.paid).includes(t)) return 'money:wrong-amount';
		if (p.type === 'change') return 'money:miscount';
		if (t < c && p.tray.includes(c - t)) return 'money:one-short';
		return t > c ? 'money:too-much' : 'money:too-little';
	}
	if (Array.isArray(answer)) return 'money:miscount';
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

/**
 * The first wrong value and one more at random, distinct, shuffled with the right one. With a single
 * distinct wrong value, just the two.
 */
export function pickOptions(r: () => number, right: number, wrongs: number[]): number[] {
	const unique = wrongs.filter((x, i) => x > 0 && x !== right && wrongs.indexOf(x) === i);
	const out = [right, ...unique.slice(0, 1), ...(unique.length > 1 ? [unique[1 + between(r, 0, unique.length - 2)]] : [])];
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
		if (exact ? t === exact : t <= max) return out;
		if (tries > 500) throw new Error(`No handful of ${pieces.join(', ')} within ${max}`);
	}
}

/** A purse with a little more or a little less than the price, for a story. */
function handfulNear(r: () => number, spec: { pieces: readonly number[]; count: readonly [number, number] }, price: number): number[] {
	for (let tries = 0; tries < 2000; tries++) {
		const out = Array.from({ length: between(r, spec.count[0], spec.count[1]) }, () => pick(r, spec.pieces));
		if (Math.abs(total(out) - price) <= 100) return out;
	}
	throw new Error(`No purse near ${price}`);
}

export type MoneySpec =
	| { type: 'name'; values: readonly number[] }
	| { type: 'count'; pieces: readonly number[]; count: readonly [number, number]; max: number; exact?: number }
	| { type: 'compare'; pieces: readonly number[]; count: readonly [number, number]; max: number }
	| { type: 'make'; min: number; max: number; step: number; tray: readonly number[] }
	| { type: 'enough'; pieces: readonly number[]; count: readonly [number, number]; max: number; story?: true }
	| { type: 'pay'; min: number; max: number; step: number; tray: readonly number[]; fewest?: true }
	| { type: 'count-up'; min: number; max: number; step: number; tray: readonly number[] }
	| { type: 'change'; method: 'column'; cents: boolean }
	| { type: 'change'; method: 'story' };

/** A price from min to max in steps of `step` céntimos. */
const priceIn = (r: () => number, min: number, max: number, step: number) => between(r, Math.ceil(min / step), Math.floor(max / step)) * step;

/** What a shopper pays with: the next coin or note above the price, or sometimes the one after. */
function payWith(r: () => number, price: number): number {
	const up = [100, 200, 500, 1000, 2000, 5000].filter((n) => n > price);
	return up[up.length > 1 && r() < 0.3 ? 1 : 0];
}

function storyIn(r: () => number): { story: Story; price: number } {
	const shop = between(r, 0, SHOPS.length - 1);
	const item = between(r, 0, SHOPS[shop].items.length - 1);
	const { min, max } = SHOPS[shop].items[item];
	return { story: { shop, item }, price: priceIn(r, min, max, 5) };
}

/** Wrong change worth offering: céntimos dropped, the wrong amount, and a slip of 10 céntimos or 1 euro. */
function changeWrongs(price: number, paid: number): number[] {
	const c = paid - price;
	return [...withoutCents(price, paid), ...wrongAmounts(price, paid).filter((v) => v <= 5000), c % 100 ? c + 10 : c + 100, c % 100 ? c - 10 : c - 100];
}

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
		case 'enough': {
			const purse = handful(r, spec.pieces, spec.count, spec.max);
			const t = total(purse);
			// Close to the money in the purse: a little more, a little less or exactly the same.
			const near = Math.max(5, t + [-50, -20, -10, 0, 10, 20, 50][between(r, 0, 6)]);
			if (!spec.story) return { type: 'enough', price: near, purse };
			const s = storyIn(r);
			return { type: 'enough', price: s.price, purse: handfulNear(r, spec, s.price), story: s.story };
		}
		case 'pay': {
			for (;;) {
				const price = priceIn(r, spec.min, spec.max, spec.step);
				const best = fewestPieces(price, spec.tray);
				if (!best || (spec.fewest && best.length !== fewestPieces(price)!.length)) continue;
				return spec.fewest ? { type: 'pay', price, tray: spec.tray, fewest: true } : { type: 'pay', price, tray: spec.tray };
			}
		}
		case 'count-up': {
			for (;;) {
				const price = priceIn(r, spec.min, spec.max, spec.step);
				const paid = payWith(r, price);
				if (paid > 2000 || countUp(price, paid).some((s) => !spec.tray.includes(s.coin))) continue;
				return { type: 'count-up', price, paid, tray: spec.tray };
			}
		}
		case 'change': {
			for (;;) {
				let price: number, paid: number, story: Story | undefined;
				if (spec.method === 'story') {
					({ story, price } = storyIn(r));
					paid = payWith(r, price);
				} else if (spec.cents) {
					// Paying a little over the price, with céntimos too: 3,25 € with 5,50 €.
					price = priceIn(r, 105, 3995, 5);
					paid = price + priceIn(r, 105, 995, 5);
					if (paid % 100 === 0 || price % 100 === 0 || paid % 100 === price % 100) continue;
				} else {
					paid = [2000, 5000][between(r, 0, 1)];
					price = between(r, 6, paid / 100 - 3) * 100;
				}
				if (spec.method === 'column' && !fitsColumn(paid, price)) continue;
				const options = pickOptions(r, paid - price, changeWrongs(price, paid));
				return spec.method === 'story'
					? { type: 'change', price, paid, options, method: 'story', story }
					: { type: 'change', price, paid, options, method: 'column' };
			}
		}
	}
}
