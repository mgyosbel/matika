import { money, type MoneyDemo, type MoneyStep } from '$lib/activities/money/activity';
import { checkInProblems } from '$lib/engine/check-in';
import type { Support, Unit } from '$lib/engine/types';
import { generateMoney, type MoneyProblem, type MoneySpec } from '$lib/math/money';
import { defineUnit } from './unit';

type Texts = Record<Support, string>;

const step = (text: string, support: Support, problem: MoneyProblem): MoneyStep => ({ kind: 'practice', text, support, problem });
const explore = (text: string, widget?: MoneyDemo): MoneyStep => ({ kind: 'explore', text, widget });

const ENOUGH_TEXT: Texts = {
	guided: 'El dinero está ordenado de mayor a menor. Súmalo y compáralo con el precio.',
	independent: 'Cuenta el dinero del monedero y compáralo con el precio.',
	paper: 'Escribe en tu cuaderno la suma del monedero y compárala con el precio. Luego elige aquí.'
};
const PAY_TEXT: Texts = {
	guided: 'Toca el dinero para ponerlo en «Tu dinero»; para quitar una pieza, tócala allí. Junto a «Tu dinero» ves cuánto llevas.',
	independent: 'Toca el dinero para pagar; para quitar una pieza, tócala otra vez.',
	paper: 'Dibuja en tu cuaderno las monedas y los billetes que usarías. Luego ponlos aquí.'
};
const FEWEST_TEXT: Texts = {
	guided: 'Empieza por la pieza más grande que no se pase del precio, y sigue así.',
	independent: 'Usa las menos piezas que puedas: empieza por la más grande que quepa.',
	paper: 'Dibuja en tu cuaderno las piezas, de la más grande a la más pequeña. Luego ponlas aquí.'
};
const COUNT_UP_TEXT: Texts = {
	guided: 'Cuenta desde el precio: primero hasta una cantidad redonda, luego de euro en euro. La recta te enseña dónde llegas.',
	independent: 'Cuenta desde el precio hasta lo que pagas, moneda a moneda.',
	paper: 'Dibuja en tu cuaderno la recta, desde el precio hasta lo que pagas. Luego pon aquí las monedas.'
};
const COLUMN_TEXT: Texts = {
	guided: 'Resta en columna, empezando por la derecha. Si arriba hay menos, tacha la cifra de la izquierda y quita 1.',
	independent: 'Resta en columna: lo que pagas menos lo que cuesta.',
	paper: 'Copia la resta en tu cuaderno, en columna, y resuélvela allí. Luego elige el resultado aquí.'
};
const STORY_TEXT: Texts = {
	guided: 'Cuenta desde el precio hasta lo que pagas: eso es la vuelta.',
	independent: 'Lee bien el problema: ¿qué cuesta y con cuánto pagas?',
	paper: 'Resuelve el problema en tu cuaderno: cuenta desde el precio hasta lo que pagas. Luego elige aquí.'
};

const textOf = (spec: MoneySpec): Texts => {
	switch (spec.type) {
		case 'enough':
			return ENOUGH_TEXT;
		case 'pay':
			return spec.fewest ? FEWEST_TEXT : PAY_TEXT;
		case 'count-up':
			return COUNT_UP_TEXT;
		case 'change':
			return spec.method === 'column' ? COLUMN_TEXT : STORY_TEXT;
		default:
			throw new Error(`M7 has no ${spec.type} problems`);
	}
};

const practiceOf = (spec: MoneySpec) => (seed: number, support: Support) => step(textOf(spec)[support], support, generateMoney(seed, spec));

const TRAY = [5, 10, 20, 50, 100, 200, 500, 1000];
const ENOUGH = { type: 'enough', pieces: [10, 20, 50, 100, 200, 500, 1000], count: [2, 5], max: 2000 } as const;
const ENOUGH_STORY = { type: 'enough', pieces: [5, 10, 20, 50, 100, 200, 500, 1000], count: [2, 5], max: 2000, story: true } as const;
const PAY = { type: 'pay', min: 105, max: 2000, step: 5, tray: TRAY } as const;
const PAY_FEWEST = { ...PAY, fewest: true } as const;
const COUNT_UP_SMALL = { type: 'count-up', min: 5, max: 195, step: 5, tray: TRAY } as const;
const COUNT_UP = { type: 'count-up', min: 105, max: 1995, step: 5, tray: TRAY } as const;
const COLUMN_EUROS = { type: 'change', method: 'column', cents: false } as const;
const COLUMN_CENTS = { type: 'change', method: 'column', cents: true } as const;
const STORY = { type: 'change', method: 'story' } as const;

/**
 * Unit M7 · Pagar y dar la vuelta. Is there enough money, paying exactly (with the fewest pieces only
 * where asked), change by counting up from the price, change as a subtraction in columns, and shopping
 * stories. Every amount is within 50 € and in multiples of 5 céntimos.
 */
export function unitM7(seed = Date.now()): Unit<MoneyProblem, MoneyDemo> {
	const s = (n: number) => seed + n;
	return {
		id: 'm7',
		title: 'Pagar y dar la vuelta',
		lessons: [
			{
				id: 'm7-l1',
				title: '¿Llega el dinero?',
				steps: [
					explore('Algo cuesta 3,40 €. ¿Llega este dinero? Cuéntalo de mayor a menor. Toca «Siguiente».', { type: 'count', values: [200, 100, 50] }),
					explore('Hay 3,50 €, que es más que 3,40 €: llega. Para pagar justo, empieza por la pieza más grande que quepa. Toca «Siguiente».', {
						type: 'count',
						values: [200, 100, 20, 20]
					}),
					practiceOf(ENOUGH)(s(1), 'guided'),
					practiceOf(PAY)(s(2), 'guided'),
					practiceOf(PAY_FEWEST)(s(3), 'guided'),
					practiceOf(ENOUGH)(s(4), 'independent'),
					practiceOf(PAY)(s(5), 'independent'),
					practiceOf(PAY_FEWEST)(s(6), 'independent'),
					practiceOf(ENOUGH)(s(7), 'paper')
				]
			},
			{
				id: 'm7-l2',
				title: 'Contar la vuelta',
				steps: [
					explore(
						'Cuesta 3,40 € y pagas con 5 €. Si el precio tiene céntimos y pagas con un billete, cuenta desde el precio: es más fácil que restar. Para dar la vuelta, cuenta desde 3,40 € hasta 5 €. Toca «Siguiente».',
						{ type: 'count-up', price: 340, paid: 500 }
					),
					explore('Ahora con 5 céntimos: cuesta 7,45 € y pagas con 10 €. Toca «Siguiente».', { type: 'count-up', price: 745, paid: 1000 }),
					practiceOf(COUNT_UP_SMALL)(s(11), 'guided'),
					practiceOf(COUNT_UP)(s(12), 'guided'),
					practiceOf(COUNT_UP_SMALL)(s(13), 'independent'),
					practiceOf(COUNT_UP)(s(14), 'independent'),
					practiceOf(COUNT_UP)(s(15), 'independent'),
					practiceOf(COUNT_UP)(s(16), 'paper')
				]
			},
			{
				id: 'm7-l3',
				title: 'La vuelta con una resta',
				steps: [
					explore(
						'Restamos en columna cuando el precio son euros justos, o cuando lo que pagas también tiene céntimos. Si todo son euros justos, resta los euros: 50 € − 23 €. Toca «Siguiente».',
						{ type: 'column', price: 2300, paid: 5000 }
					),
					explore('Si hay céntimos, escríbelos detrás de la coma, con la coma debajo de la coma: 8,75 € − 3,40 €. Toca «Siguiente».', {
						type: 'column',
						price: 340,
						paid: 875
					}),
					practiceOf(COLUMN_EUROS)(s(21), 'guided'),
					practiceOf(COLUMN_CENTS)(s(22), 'guided'),
					practiceOf(COLUMN_EUROS)(s(23), 'independent'),
					practiceOf(COLUMN_CENTS)(s(24), 'independent'),
					practiceOf(COLUMN_CENTS)(s(25), 'independent'),
					practiceOf(COLUMN_CENTS)(s(26), 'paper')
				]
			},
			{
				id: 'm7-l4',
				title: 'De compras',
				steps: [
					explore('En la panadería, una barra de pan cuesta 85 céntimos y pagas con 1 €. Cuenta desde 85 céntimos hasta 1 €. Toca «Siguiente».', {
						type: 'count-up',
						price: 85,
						paid: 100
					}),
					practiceOf(STORY)(s(31), 'guided'),
					practiceOf(ENOUGH_STORY)(s(32), 'guided'),
					practiceOf(STORY)(s(33), 'independent'),
					practiceOf(ENOUGH_STORY)(s(34), 'independent'),
					practiceOf(STORY)(s(35), 'independent'),
					practiceOf(STORY)(s(36), 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;

const CHECK_IN_SPECS: MoneySpec[] = [ENOUGH, PAY, COUNT_UP, COLUMN_EUROS, PAY_FEWEST, COLUMN_CENTS, STORY, ENOUGH_STORY];

/** The Reto: is there enough, paying, counting up the change, the change in columns and shopping stories. */
export const checkInM7 = (seed = Date.now()) =>
	checkInProblems(money, (s, i) => generateMoney(s, CHECK_IN_SPECS[i % CHECK_IN_SPECS.length]), seed, CHECK_IN_SIZE);

export const m7 = defineUnit({ activity: money, unit: unitM7, checkIn: checkInM7 });
