import { addends, ADD_MISTAKES, answerOf, diagnoseAdd, type AddMistake, type AddProblem, type Thing } from '$lib/math/addition';
import type { Activity, Step, Support } from '$lib/engine/types';

/**
 * Demo Widgets: a ten-frame with a and b objects to tap and count, a number track to hop along from a,
 * the amigos del 10 one by one, and a ten-frame turned round (a + b, then b + a).
 */
export type AddDemo =
	| { type: 'frame'; a: number; b: number; thing?: Thing }
	| { type: 'track'; a: number; b: number }
	| { type: 'bonds' }
	| { type: 'turn'; a: number; b: number };

export type AddStep = Step<AddProblem, AddDemo>;

const upFrom = (from: number, k: number) => Array.from({ length: k }, (_, i) => from + i + 1).join(', ');

function hintFor(p: AddProblem, mistake: AddMistake, support: Support): string {
	if (p.type === 'bond') {
		const tf = support === 'paper' ? 'Dibuja un marco de diez y pinta' : 'Mira el marco de diez: hay';
		return mistake === 'add:bond-mix'
			? `Casi. ${tf} ${p.part}. ¿Cuántas casillas quedan vacías hasta llegar a ${p.whole}?`
			: `Buscamos el amigo del ${p.part}: lo que le falta para llegar a ${p.whole}. Cuenta desde ${p.part} hasta ${p.whole}.`;
	}
	const [big, small] = addends(p);
	switch (mistake) {
		case 'add:off-by-one':
			return p.type === 'join'
				? support === 'paper'
					? 'Te has saltado uno o has contado uno dos veces. Cuenta otra vez, despacio.'
					: 'Te has saltado uno o has contado uno dos veces. Toca cada uno al contarlo, sin repetir.'
				: `Casi. Empieza en ${big} y da ${small} ${small === 1 ? 'salto' : 'saltos'} hacia delante, contándolos con los dedos.`;
		case 'add:recount-first':
			return `El ${big} ya lo tienes: no lo vuelvas a contar. Di ${big} en tu cabeza y sigue: ${upFrom(big, 1)}…`;
		case 'add:subtracted':
			return 'El signo + significa juntar: el resultado es más grande que los dos números. ¡No quites, añade!';
		default:
			return p.type === 'join'
				? 'Cuenta todos los de un color y luego sigue con los del otro.'
				: `Empieza por el número más grande, el ${big}, y cuenta ${small} más hacia delante.`;
	}
}

export function workedAdd(p: AddProblem): string {
	const c = answerOf(p);
	if (p.type === 'bond')
		return `Desde ${p.part} hasta ${p.whole} faltan ${c}: ${upFrom(p.part, c)}. Son amigos: ${p.part} + ${c} = ${p.whole}.`;
	const [big, small] = addends(p);
	const steps = `Empezamos en ${big} y contamos ${small} más: ${upFrom(big, small)}.`;
	if (p.type === 'turn') return `${p.b} + ${p.a} = ${c}, y al dar la vuelta la suma no cambia: ${p.a} + ${p.b} = ${c}.`;
	if (p.type === 'join') return `${steps} ¡Hay ${c} en total! ${p.a} + ${p.b} = ${c}.`;
	return `${steps} ${p.a} + ${p.b} = ${c}.`;
}

/** Adding within 10 (S1), with room for S3–S5. No written work. */
export const addition: Activity<AddProblem, AddDemo, null> = {
	id: 'add',
	mistakes: ADD_MISTAKES,
	initialWork: () => null,
	key: (p) =>
		Object.entries(p)
			.sort(([a], [b]) => a.localeCompare(b))
			.map(([k, v]) => `${k}=${v}`)
			.join(';'),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseAdd(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as AddMistake, support),
	worked: workedAdd,
	demoNeedsDone: (w) => w.type === 'frame' || w.type === 'track',
	refuerzo(p) {
		const [a, b] = p.type === 'bond' ? addends(p) : [p.a, p.b];
		const text =
			p.type === 'bond'
				? `Vamos a contar: hay ${a} canicas azules. ¿Cuántas faltan para llenar el marco?`
				: `Vamos a juntar ${a} y ${b} canicas. Toca cada una para contarlas.`;
		return { kind: 'explore', text, widget: { type: 'frame', a, b } };
	},
	checkInText: 'Piensa y responde.'
};
