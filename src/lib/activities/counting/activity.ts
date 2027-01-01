import { answerOf, COUNT_MISTAKES, diagnoseCount, type CountMistake, type CountProblem, type Thing } from '$lib/math/counting';
import type { Activity, Step, Support } from '$lib/engine/types';

/** Demo Widgets: objects to tap and count, the hundred chart (optionally hopping by `step`), objects in pairs. */
export type CountDemo = { type: 'count'; count: number; thing: Thing } | { type: 'chart'; step?: 2 | 5 | 10 } | { type: 'pairs'; n: number };

export type CountStep = Step<CountProblem, CountDemo>;

const PLURAL: Record<Thing, string> = { canica: 'canicas', cromo: 'cromos' };

function hintFor(p: CountProblem, mistake: CountMistake, support: Support): string {
	switch (mistake) {
		case 'count:off-by-one':
			return p.type === 'objects'
				? support === 'paper'
					? 'Te has saltado uno o has contado uno dos veces. Cuenta otra vez, despacio.'
					: 'Te has saltado uno o has contado uno dos veces. Toca cada uno al contarlo, sin repetir.'
				: p.type === 'skip'
					? `Casi: te has pasado un salto. Cuenta los saltos de ${p.step} en ${p.step} desde el principio.`
					: 'Casi. Te has pasado por uno. Di los números en voz alta, de uno en uno.';
		case 'count:off-by-ten':
			return p.type === 'objects'
				? 'Revisa los grupos de diez: cuenta 10, 20, 30… y luego los sueltos.'
				: 'Has mirado la fila de arriba o la de abajo. En la tabla, cada fila es una decena.';
		case 'count:ten-crossing':
			return p.type === 'neighbour' && p.dir === 'before'
				? 'Al ir hacia atrás desde una decena justa, se vuelve a la decena anterior: antes del 40 va el 39.'
				: 'Después del 9 empieza una decena nueva: después del 39 viene el 40, no el 310.';
		case 'count:wrong-direction':
			return p.type === 'neighbour' && p.dir === 'before'
				? '¡Ese va después! Nos piden el de antes: uno menos.'
				: '¡Ese va antes! Nos piden el de después: uno más.';
		case 'count:skip-step':
			return p.type === 'skip'
				? `No vamos de uno en uno: cada salto suma ${p.step}. Mira de cuánto en cuánto crece la serie.`
				: 'Mira de cuánto en cuánto crece la serie.';
		case 'count:parity-swap':
			return p.type === 'parity' && p.n <= 20
				? 'Haz parejas. Si no sobra ninguno, es par; si sobra uno, es impar.'
				: 'Haz parejas, o mira la última cifra: los pares terminan en 0, 2, 4, 6 u 8.';
		default:
			if (p.type === 'skip') return `Cada salto suma ${p.step}. Mira el número de antes del hueco y súmale ${p.step}.`;
			return p.type === 'objects'
				? 'Cuenta primero los grupos de diez: 10, 20, 30… Luego sigue con los sueltos.'
				: 'Fíjate bien en los números de alrededor y cuenta de uno en uno.';
	}
}

const tensWord = (t: number) => Array.from({ length: t }, (_, i) => (i + 1) * 10).join(', ');

export function workedCount(p: CountProblem): string {
	const c = answerOf(p);
	switch (p.type) {
		case 'objects': {
			const [t, u] = [Math.floor(c / 10), c % 10];
			const tens = t ? `Hay ${t} ${t === 1 ? 'grupo' : 'grupos'} de diez: ${tensWord(t)}. ` : '';
			const ones = u ? `Luego ${u} ${u === 1 ? 'suelto' : 'sueltos'}: ${Array.from({ length: u }, (_, i) => t * 10 + i + 1).join(', ')}. ` : '';
			return `${tens}${ones}¡Son ${c} ${PLURAL[p.thing]}!`;
		}
		case 'chart':
			return `En la tabla, el hueco está después del ${c - 1} y antes del ${c + 1}: es el ${c}.`;
		case 'neighbour':
			return p.dir === 'after'
				? `Después del ${p.n} viene el ${c}.${c % 10 === 0 ? ' Al pasar el 9, empieza una decena nueva.' : ''}`
				: `Antes del ${p.n} va el ${c}.${p.n % 10 === 0 ? ' Volvemos a la decena anterior, que acaba en 9.' : ''}`;
		case 'skip': {
			const terms = Array.from({ length: p.length }, (_, i) => p.start + p.step * i);
			return `Vamos de ${p.step} en ${p.step}: ${terms.join(', ')}. En el hueco va el ${c}.`;
		}
		case 'parity': {
			const pairs = Math.floor(p.n / 2);
			return p.n % 2 === 0
				? `Con ${p.n} hacemos ${pairs} ${pairs === 1 ? 'pareja' : 'parejas'} y no sobra ninguno: ${p.n} es par.`
				: `Con ${p.n} hacemos ${pairs} ${pairs === 1 ? 'pareja' : 'parejas'} y sobra uno: ${p.n} es impar.`;
		}
	}
}

/** Counting to 100 (N1). No written work. */
export const counting: Activity<CountProblem, CountDemo, null> = {
	id: 'count',
	mistakes: COUNT_MISTAKES,
	initialWork: () => null,
	key: (p) =>
		Object.entries(p)
			.sort(([a], [b]) => a.localeCompare(b))
			.map(([k, v]) => `${k}=${v}`)
			.join(';'),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseCount(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as CountMistake, support),
	worked: workedCount,
	demoNeedsDone: (w) => w.type === 'count',
	refuerzo(p) {
		if (p.type === 'parity')
			return {
				kind: 'explore',
				text: `Vamos a hacer parejas con ${p.n} ${p.n === 1 ? 'canica' : 'canicas'}. ¿Sobra alguna?`,
				widget: { type: 'pairs', n: p.n }
			};
		if (p.type === 'skip')
			return { kind: 'explore', text: `Mira la tabla del 100. Saltamos de ${p.step} en ${p.step}.`, widget: { type: 'chart', step: p.step } };
		const n = answerOf(p);
		return { kind: 'explore', text: `Vamos a contar ${n} canicas, tocando cada una.`, widget: { type: 'count', count: n, thing: 'canica' } };
	},
	checkInText: 'Mira bien y responde.'
};
