import type { Activity, Step } from '$lib/engine/types';
import {
	changeOf,
	countUp,
	diagnoseMoney,
	fewestPay,
	formatMoney,
	isCoin,
	isCorrectMoney,
	makeExample,
	MONEY_MISTAKES,
	moneyWords,
	pieceName,
	rightAnswer,
	SHOPS,
	total,
	type MoneyAnswer,
	type MoneyMistake,
	type MoneyProblem
} from '$lib/math/money';

/**
 * Demo Widgets, played one tap at a time: `pieces` shows coins and notes one by one, saying each
 * one's value; `count` adds them up, biggest first, saying the running total; `count-up` (M7) gives
 * change by counting up from the price to what was paid, hop by hop; `column` (M7) subtracts paid −
 * price in columns, one column at a time from the right.
 */
export type MoneyDemo =
	| { type: 'pieces'; values: number[] }
	| { type: 'count'; values: number[] }
	| { type: 'count-up'; price: number; paid: number }
	| { type: 'column'; price: number; paid: number };

export type MoneyStep = Step<MoneyProblem, MoneyDemo>;

/** Biggest first: the order to count money in. */
export const sorted = (values: readonly number[]) => [...values].sort((a, b) => b - a);

/** «2 € + 50 céntimos + 20 céntimos». */
export const sumText = (values: readonly number[]) => sorted(values).map(formatMoney).join(' + ');

export const PURSES = ['Monedero 1', 'Monedero 2'] as const;

export function question(p: MoneyProblem): string {
	switch (p.type) {
		case 'name':
			return `¿Cuánto vale ${isCoin(p.value) ? 'esta moneda' : 'este billete'}?`;
		case 'count':
			return '¿Cuánto dinero hay?';
		case 'compare':
			return '¿En qué monedero hay más dinero?';
		case 'make':
			return `Junta ${formatMoney(p.target)} con monedas.`;
		case 'enough':
			return p.story
				? `En ${shopOf(p.story)}, ${itemOf(p.story)} cuesta ${formatMoney(p.price)}. ¿Te llega con el dinero del monedero?`
				: `Cuesta ${formatMoney(p.price)}. ¿Llega el dinero del monedero para pagarlo?`;
		case 'pay':
			return p.fewest
				? `Paga ${formatMoney(p.price)} justo, con las menos monedas y billetes que puedas.`
				: `Paga ${formatMoney(p.price)} justo, sin que te tengan que dar la vuelta.`;
		case 'count-up':
			return `Cuesta ${formatMoney(p.price)} y pagas con ${formatMoney(p.paid)}. Da la vuelta: cuenta desde ${formatMoney(p.price)} hasta ${formatMoney(p.paid)}.`;
		case 'change':
			return p.story
				? `En ${shopOf(p.story)} compras ${itemOf(p.story)} de ${formatMoney(p.price)} y pagas con ${formatMoney(p.paid)}. ¿Cuánto te dan de vuelta?`
				: `Cuesta ${formatMoney(p.price)} y pagas con ${formatMoney(p.paid)}. ¿Cuánto te dan de vuelta?`;
	}
}

const shopOf = (s: { shop: number }) => SHOPS[s.shop].name;
const itemOf = (s: { shop: number; item: number }) => SHOPS[s.shop].items[s.item].name;

/** The yes-or-no answers to «is there enough?». */
export const ENOUGH = [
	{ label: 'Sí, llega', value: 1 },
	{ label: 'No llega', value: 0 }
];

/** True when the Learner pays or gives change by tapping coins and notes: the answer is the pieces. */
export const tapsPieces = (p: MoneyProblem): p is Extract<MoneyProblem, { type: 'pay' | 'count-up' }> => p.type === 'pay' || p.type === 'count-up';

/** The pieces shown as the right answer: the fewest that pay, or the counting-up coins. */
export function examplePieces(p: MoneyProblem): number[] {
	if (p.type === 'pay') return fewestPay(p);
	if (p.type === 'count-up') return countUp(p.price, p.paid, p.tray).map((s) => s.coin);
	if (p.type === 'make') return makeExample(p.target, p.tray);
	return [];
}

/** Céntimos are written in the column when either amount has them; whole euros otherwise. */
const withCents = (price: number, paid: number) => price % 100 !== 0 || paid % 100 !== 0;

const euroDigits = (c: number, cents: boolean) => (cents ? `${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')}` : String(c / 100));

/** paid − price as written in columns: «8,75» − «3,40» = «5,35», or «50» − «23» = «27», in euros. */
export function columnText(price: number, paid: number) {
	const cents = withCents(price, paid);
	return { top: euroDigits(paid, cents), bottom: euroDigits(price, cents), result: euroDigits(paid - price, cents) };
}

/** One sentence per column, from the right, as S7a works them: borrow from the column to the left when the top is smaller. */
export function columnSteps(price: number, paid: number): string[] {
	const scale = withCents(price, paid) ? 1 : 100;
	const top = String(paid / scale)
		.split('')
		.reverse()
		.map(Number);
	const bottom = String(price / scale)
		.split('')
		.reverse()
		.map(Number);
	let borrowed = 0;
	return top.map((t0, i) => {
		const t = t0 - borrowed;
		const b = bottom[i] ?? 0;
		const lent = borrowed ? `El ${t0} se queda en ${t}. ` : '';
		borrowed = t < b ? 1 : 0;
		if (t < b) return `${lent}${t} − ${b} no se puede: tacha la cifra de la izquierda y quita 1. Ahora ${t + 10} − ${b} = ${t + 10 - b}.`;
		return `${lent}${t} − ${b} = ${t - b}.`;
	});
}

/** «3,50 €, 4 €, 5 €»: where counting up lands. */
const landings = (price: number, paid: number) =>
	countUp(price, paid)
		.map((s) => formatMoney(s.to))
		.join(', ');

/** «10 céntimos + 50 céntimos + 1 € = 1,60 €», in the order counted. */
function countUpText(price: number, paid: number): string {
	const coins = countUp(price, paid).map((s) => s.coin);
	const c = formatMoney(changeOf(price, paid));
	return coins.length > 1 ? `${coins.map(formatMoney).join(' + ')} = ${c}` : c;
}

/** The answer buttons, by value in céntimos; null when the Learner taps coins instead. */
export function options(p: MoneyProblem): { label: string; value: number }[] | null {
	switch (p.type) {
		case 'name':
		case 'count':
			return p.options.map((v) => ({ label: formatMoney(v), value: v }));
		case 'compare':
			return p.purses.map((x, i) => ({ label: PURSES[i], value: total(x) }));
		case 'enough':
			return ENOUGH;
		case 'change':
			return p.options.map((v) => ({ label: formatMoney(v), value: v }));
		case 'make':
		case 'pay':
		case 'count-up':
			return null;
	}
}

const COUNT_TIP = 'Empieza por el billete o la moneda que más vale y ve sumando, de uno en uno.';

function hintFor(p: MoneyProblem, m: MoneyMistake): string {
	switch (p.type) {
		case 'enough':
		case 'pay':
		case 'count-up':
		case 'change':
			return changeHint(p, m);
	}
	switch (m) {
		case 'money:counted-pieces':
			return 'Has contado cuántas monedas hay, no cuánto valen. Cada moneda o billete vale lo que lleva escrito: suma esos valores.';
		case 'money:units':
			return 'Cuidado con céntimos y euros: en las monedas, «cts» son céntimos y «€» son euros. 100 céntimos son 1 euro.';
		case 'money:skipped':
			return `Te has dejado una moneda o un billete sin sumar. ${COUNT_TIP}`;
		case 'money:miscount':
			return p.type === 'compare' ? `Cuenta el dinero de cada monedero. ${COUNT_TIP}` : `Vuelve a contar. ${COUNT_TIP}`;
		case 'money:value':
			return `Lee el número que lleva escrito ${p.type === 'name' && !isCoin(p.value) ? 'el billete' : 'la moneda'}, y si dice «cts» o «€».`;
		case 'money:too-much':
			return `Te has pasado de ${formatMoney(rightAnswer(p))}. Toca una moneda de las que has puesto para quitarla.`;
		case 'money:too-little':
			return `Aún no llegas a ${formatMoney(rightAnswer(p))}. Añade más monedas.`;
		default:
			return `Vuelve a contar. ${COUNT_TIP}`;
	}
}

const TAKE_ONE = 'Toca una de las que has puesto para quitarla.';

function changeHint(p: Extract<MoneyProblem, { type: 'enough' | 'pay' | 'count-up' | 'change' }>, m: MoneyMistake): string {
	const price = formatMoney(p.price);
	const paid = p.type === 'count-up' || p.type === 'change' ? formatMoney(p.paid) : '';
	switch (m) {
		case 'money:paid-less':
			return p.type === 'enough'
				? `Cuenta todo el dinero del monedero y compáralo con ${price}: si hay menos, no llega.`
				: `Con ese dinero no llegas a ${price}. Añade más monedas o billetes.`;
		case 'money:forgot-cents':
			return p.type === 'pay'
				? `No te olvides de los céntimos: ${price} son ${moneyWords(p.price)}.`
				: `No te olvides de los céntimos: la vuelta también lleva céntimos. Cuenta desde ${price} hasta ${paid}.`;
		case 'money:wrong-amount':
			return `La vuelta es lo que falta para ir de ${price}, lo que cuesta, hasta ${paid}, lo que pagas.`;
		case 'money:one-short':
			return `Casi: te falta una moneda para llegar a ${paid}. Cuenta otra vez desde ${price}.`;
		case 'money:not-fewest':
			return 'Pagas justo, pero puedes hacerlo con menos piezas: cambia varias monedas pequeñas por una que valga lo mismo.';
		case 'money:too-much':
			return p.type === 'count-up' ? `Te has pasado de ${paid}: para justo al llegar. ${TAKE_ONE}` : `Te has pasado de ${price}. ${TAKE_ONE}`;
		case 'money:too-little':
			return `Aún no llegas a ${paid}. Sigue contando desde donde vas.`;
		default:
			if (p.type === 'enough') return `Cuenta otra vez el dinero del monedero y compáralo con ${price}.`;
			if (p.type === 'change' && p.method === 'column')
				return 'Repasa la resta en columna, empezando por la derecha: si arriba hay menos, rompe una de la columna de la izquierda.';
			return `Vuelve a calcular: cuenta desde ${price} hasta ${paid}.`;
	}
}

export function workedMoney(p: MoneyProblem): string {
	switch (p.type) {
		case 'name':
			return `Es ${isCoin(p.value) ? 'una' : 'un'} ${pieceName(p.value)}: lleva escrito ${formatMoney(p.value)}.`;
		case 'count':
			return p.pieces.length === 1 ? `Hay ${formatMoney(p.pieces[0])}.` : `De mayor a menor: ${sumText(p.pieces)} = ${formatMoney(total(p.pieces))}.`;
		case 'compare': {
			const [a, b] = p.purses.map(total);
			const rich = a > b ? 0 : 1;
			const each = p.purses.map((x, i) => `${PURSES[i]}: ${formatMoney(total(x))}`).join('; ');
			const fewer = p.purses[rich].length < p.purses[1 - rich].length ? ', aunque tiene menos monedas' : '';
			return `${each}. Hay más dinero en el ${PURSES[rich].toLowerCase()}${fewer}.`;
		}
		case 'make': {
			const ex = makeExample(p.target, p.tray);
			return `Por ejemplo: ${ex.length > 1 ? `${sumText(ex)} = ` : ''}${formatMoney(p.target)}. Vale cualquier otra forma de juntar ${moneyWords(p.target)}.`;
		}
		case 'enough': {
			const t = total(p.purse);
			const sum = p.purse.length > 1 ? `${sumText(p.purse)} = ${formatMoney(t)}` : formatMoney(t);
			if (t < p.price) return `En el monedero hay ${sum}. Es menos que ${formatMoney(p.price)}: no llega.`;
			return `En el monedero hay ${sum}. ${t === p.price ? 'Es justo' : 'Es más que'} ${formatMoney(p.price)}: llega.`;
		}
		case 'pay': {
			const ex = fewestPay(p);
			const sum = `${ex.length > 1 ? `${sumText(ex)} = ` : ''}${formatMoney(p.price)}`;
			const n = ex.length === 1 ? 'una sola pieza' : `${ex.length} piezas`;
			return p.fewest
				? `Empieza por la pieza más grande que quepa: ${sum}. Son ${n}, las menos posibles.`
				: `Por ejemplo: ${sum}. Vale cualquier otra forma de pagar ${moneyWords(p.price)} justo.`;
		}
		case 'count-up':
			return `Cuenta desde ${formatMoney(p.price)}: ${landings(p.price, p.paid)}. La vuelta es ${countUpText(p.price, p.paid)}.`;
		case 'change':
			return p.method === 'column'
				? `En columna, con ${p.price % 100 || p.paid % 100 ? 'los céntimos debajo de los céntimos' : 'las unidades debajo de las unidades'}: ${formatMoney(p.paid)} − ${formatMoney(p.price)} = ${formatMoney(changeOf(p.price, p.paid))}.`
				: `Cuenta desde ${formatMoney(p.price)}: ${landings(p.price, p.paid)}. Te dan de vuelta ${countUpText(p.price, p.paid)}.`;
	}
}

function refuerzo(p: MoneyProblem): MoneyStep {
	switch (p.type) {
		case 'name':
			return {
				kind: 'explore',
				text: 'Toca «Siguiente» y mira lo que lleva escrito cada moneda y cada billete.',
				widget: { type: 'pieces', values: sorted([p.value, ...p.options.filter((v) => v !== p.value)]) }
			};
		case 'count':
		case 'compare': {
			const values = p.type === 'count' ? p.pieces : p.purses.find((x) => total(x) === rightAnswer(p))!;
			return {
				kind: 'explore',
				text: 'Toca «Siguiente» y mira cómo se cuenta el dinero: de mayor a menor, sumando el valor de cada pieza.',
				widget: { type: 'count', values: sorted(values) }
			};
		}
		case 'make':
			return {
				kind: 'explore',
				text: `Toca «Siguiente» y mira una forma de juntar ${formatMoney(p.target)}.`,
				widget: { type: 'count', values: makeExample(p.target, p.tray) }
			};
		case 'enough':
			return {
				kind: 'explore',
				text: `Toca «Siguiente» y cuenta el dinero del monedero, de mayor a menor. Luego compáralo con ${formatMoney(p.price)}.`,
				widget: { type: 'count', values: sorted(p.purse) }
			};
		case 'pay':
			return {
				kind: 'explore',
				text: `Toca «Siguiente» y mira cómo pagar ${formatMoney(p.price)} justo, empezando por la pieza más grande que quepa.`,
				widget: { type: 'count', values: fewestPay(p) }
			};
		case 'count-up':
			return {
				kind: 'explore',
				text: `Toca «Siguiente» y mira cómo se cuenta la vuelta, desde ${formatMoney(p.price)} hasta ${formatMoney(p.paid)}.`,
				widget: { type: 'count-up', price: p.price, paid: p.paid }
			};
		case 'change':
			return p.method === 'column'
				? {
						kind: 'explore',
						text: 'Toca «Siguiente» y mira la resta en columna, de derecha a izquierda.',
						widget: { type: 'column', price: p.price, paid: p.paid }
					}
				: {
						kind: 'explore',
						text: `Toca «Siguiente» y mira cómo se cuenta la vuelta, desde ${formatMoney(p.price)} hasta ${formatMoney(p.paid)}.`,
						widget: { type: 'count-up', price: p.price, paid: p.paid }
					};
	}
}

/**
 * Monedas y billetes (M6): recognising euro coins and notes, counting them and making up an amount;
 * Pagar y dar la vuelta (M7): is there enough, paying exactly, and giving change by counting up or in
 * columns. Answers are céntimos, or the pieces tapped (see `MoneyAnswer`). No written work.
 */
export const money: Activity<MoneyProblem, MoneyDemo, null, MoneyAnswer> = {
	id: 'money',
	mistakes: MONEY_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectMoney,
	diagnose: (p, { answer }) => diagnoseMoney(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as MoneyMistake),
	worked: workedMoney,
	demoNeedsDone: () => true,
	refuerzo,
	checkInText: 'Mira el dinero y responde.'
};
