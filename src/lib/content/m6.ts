import { money, type MoneyDemo, type MoneyStep } from '$lib/activities/money/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { CENTS, COINS, generateMoney, makeExample, NOTES, PIECES, type MoneyProblem, type MoneySpec, type MoneyType } from '$lib/math/money';
import { defineUnit } from './unit';

const step = (text: string, support: Support, problem: MoneyProblem): MoneyStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: MoneyDemo): MoneyStep => ({ kind: 'explore', text, widget });

type Texts = Record<Support, string>;

type M6Type = Extract<MoneyType, 'name' | 'count' | 'compare' | 'make'>;

const TEXTS: Record<M6Type, Texts> = {
	name: {
		guided: 'Lee el número que lleva escrito y fíjate si dice «cts» (céntimos) o «€» (euros).',
		independent: 'Lee lo que lleva escrito.',
		paper: 'Dibuja en tu cuaderno lo que ves y escribe cuánto vale. Luego elige aquí.'
	},
	count: {
		guided: 'El dinero está ordenado de mayor a menor. Suma el valor de cada pieza, de una en una.',
		independent: 'Suma el valor de cada moneda y de cada billete.',
		paper: 'Escribe en tu cuaderno la suma, de mayor a menor. Luego elige el total aquí.'
	},
	compare: {
		guided: 'Cuenta el dinero de cada monedero, no cuántas monedas tiene.',
		independent: 'Cuenta el dinero de cada monedero.',
		paper: 'Escribe en tu cuaderno cuánto hay en cada monedero. Luego elige aquí.'
	},
	make: {
		guided: 'Toca monedas para ponerlas en «Tu dinero»; para quitar una, tócala allí. Junto a «Tu dinero» ves cuánto llevas.',
		independent: 'Toca monedas para juntar esa cantidad; para quitar una, tócala otra vez.',
		paper: 'Dibuja en tu cuaderno las monedas que usarías. Luego ponlas aquí.'
	}
};

const practiceOf = (spec: Extract<MoneySpec, { type: M6Type }>) => (seed: number, support: Support) =>
	step(TEXTS[spec.type][support], support, generateMoney(seed, spec));

const BIG_PIECES = [100, 200, ...NOTES];
const SMALL = { type: 'name', values: CENTS } as const;
const BIG = { type: 'name', values: BIG_PIECES } as const;
const ALL_NAMES = { type: 'name', values: PIECES } as const;
const EURO = { type: 'count', pieces: [10, 20, 50], count: [2, 6], max: 100, exact: 100 } as const;
const UNDER_EURO = { type: 'count', pieces: CENTS, count: [3, 5], max: 99 } as const;
const TWO_EUROS = { type: 'count', pieces: [...CENTS.slice(2), 100], count: [3, 5], max: 200 } as const;
const TWENTY = { type: 'count', pieces: [5, 10, 20, 50, 100, 200, 500, 1000], count: [3, 6], max: 2000 } as const;
const COMPARE = { type: 'compare', pieces: [10, 20, 50, 100, 200], count: [1, 4], max: 500 } as const;
const MAKE_SMALL = { type: 'make', min: 15, max: 95, step: 5, tray: COINS } as const;
const MAKE_BIG = { type: 'make', min: 110, max: 500, step: 10, tray: COINS } as const;

/** Unit M6 · Monedas y billetes. Coins and notes, 100 céntimos make 1 euro, counting money, then making an amount up. */
export function unitM6(seed = Date.now()): Unit<MoneyProblem, MoneyDemo> {
	const s = (n: number) => seed + n;
	return {
		id: 'm6',
		title: 'Monedas y billetes',
		lessons: [
			{
				id: 'm6-l1',
				title: 'Monedas y billetes',
				steps: [
					explore('Estas son las monedas de céntimos. Cada una lleva escrito cuánto vale. Toca «Siguiente».', { type: 'pieces', values: CENTS }),
					explore('Y estas son las de euros, y los billetes. Fíjate: en el centro y el borde son distintas. Toca «Siguiente».', {
						type: 'pieces',
						values: BIG_PIECES
					}),
					practiceOf(SMALL)(s(1), 'guided'),
					practiceOf(BIG)(s(2), 'guided'),
					practiceOf(SMALL)(s(3), 'independent'),
					practiceOf(BIG)(s(4), 'independent'),
					practiceOf(ALL_NAMES)(s(5), 'independent'),
					practiceOf(ALL_NAMES)(s(6), 'paper')
				]
			},
			{
				id: 'm6-l2',
				title: '100 céntimos son 1 euro',
				steps: [
					explore('Vamos a contar estas monedas de céntimos. Toca «Siguiente».', { type: 'count', values: [50, 20, 20, 10] }),
					practiceOf(EURO)(s(11), 'guided'),
					practiceOf(UNDER_EURO)(s(12), 'guided'),
					practiceOf(UNDER_EURO)(s(13), 'independent'),
					practiceOf(EURO)(s(14), 'independent'),
					practiceOf(TWO_EUROS)(s(15), 'independent'),
					practiceOf(TWO_EUROS)(s(16), 'paper')
				]
			},
			{
				id: 'm6-l3',
				title: 'Contar dinero',
				steps: [
					explore('Para contar dinero, empieza por lo que más vale. Toca «Siguiente».', { type: 'count', values: [1000, 500, 200, 50, 20] }),
					practiceOf(TWENTY)(s(21), 'guided'),
					practiceOf(COMPARE)(s(22), 'guided'),
					practiceOf(TWENTY)(s(23), 'independent'),
					practiceOf(COMPARE)(s(24), 'independent'),
					practiceOf(TWENTY)(s(25), 'independent'),
					practiceOf(COMPARE)(s(26), 'independent'),
					practiceOf(TWENTY)(s(27), 'paper')
				]
			},
			{
				id: 'm6-l4',
				title: 'Juntar una cantidad',
				steps: [
					explore('Una forma de juntar 1,50 €. Toca «Siguiente».', { type: 'count', values: makeExample(150, COINS) }),
					explore('Otra forma de juntar lo mismo, con otras monedas. Las dos valen. Toca «Siguiente».', { type: 'count', values: [50, 50, 50] }),
					practiceOf(MAKE_SMALL)(s(31), 'guided'),
					practiceOf(MAKE_BIG)(s(32), 'guided'),
					practiceOf(MAKE_SMALL)(s(33), 'independent'),
					practiceOf(MAKE_BIG)(s(34), 'independent'),
					practiceOf(MAKE_BIG)(s(35), 'independent'),
					practiceOf(MAKE_BIG)(s(36), 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const CHECK_IN_SPECS: Extract<MoneySpec, { type: M6Type }>[] = [ALL_NAMES, EURO, TWENTY, COMPARE, MAKE_SMALL, TWO_EUROS, MAKE_BIG, TWENTY];

/** The Reto: naming, counting, comparing and making amounts. */
export const checkInM6 = (seed = Date.now()) =>
	checkInProblems(money, (s, i) => generateMoney(s, CHECK_IN_SPECS[i % CHECK_IN_SPECS.length]), seed, CHECK_IN_SIZE);

export const m6 = defineUnit({ activity: money, unit: unitM6, checkIn: checkInM6 });
