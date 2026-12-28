import type { Activity, Step } from '$lib/engine/types';
import {
	diagnoseMoney,
	formatMoney,
	isCoin,
	isCorrectMoney,
	makeExample,
	MONEY_MISTAKES,
	moneyWords,
	pieceName,
	rightAnswer,
	total,
	type MoneyMistake,
	type MoneyProblem
} from '$lib/math/money';

/**
 * Demo Widgets, played one tap at a time: `pieces` shows coins and notes one by one, saying each
 * one's value; `count` adds them up, biggest first, saying the running total.
 */
export type MoneyDemo = { type: 'pieces'; values: number[] } | { type: 'count'; values: number[] };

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
	}
}

/** The answer buttons, by value in céntimos; null when the Learner taps coins instead. */
export function options(p: MoneyProblem): { label: string; value: number }[] | null {
	switch (p.type) {
		case 'name':
		case 'count':
			return p.options.map((v) => ({ label: formatMoney(v), value: v }));
		case 'compare':
			return p.purses.map((x, i) => ({ label: PURSES[i], value: total(x) }));
		case 'make':
			return null;
	}
}

const COUNT_TIP = 'Empieza por el billete o la moneda que más vale y ve sumando, de uno en uno.';

function hintFor(p: MoneyProblem, m: MoneyMistake): string {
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
	}
}

export function workedMoney(p: MoneyProblem): string {
	switch (p.type) {
		case 'name':
			return `Es ${isCoin(p.value) ? 'una' : 'un'} ${pieceName(p.value)}: lleva escrito ${formatMoney(p.value)}.`;
		case 'count':
			return p.pieces.length === 1
				? `Hay ${formatMoney(p.pieces[0])}.`
				: `De mayor a menor: ${sumText(p.pieces)} = ${formatMoney(total(p.pieces))}.`;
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
	}
}

/**
 * Monedas y billetes (M6): recognising euro coins and notes, counting them and making up an amount.
 * Every answer is a whole number of céntimos (see `MoneyProblem`). No written work.
 */
export const money: Activity<MoneyProblem, MoneyDemo, null> = {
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
