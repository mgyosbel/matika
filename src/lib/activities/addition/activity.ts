import { addends, ADD_MISTAKES, answerOf, diagnoseAdd, makeTen, type AddMistake, type AddProblem, type Thing } from '$lib/math/addition';
import type { Activity, Step, Support } from '$lib/engine/types';

/**
 * Demo Widgets: a ten-frame (two past 10) with a and b objects to tap and count, a number track to hop along from a,
 * the amigos del 10 one by one, a ten-frame turned round (a + b, then b + a), making ten in two moves
 * (complete the ten, then add the rest), and a double then its near-double (a + a, then a + a + 1).
 */
export type AddDemo =
	| { type: 'frame'; a: number; b: number; thing?: Thing }
	| { type: 'track'; a: number; b: number }
	| { type: 'bonds' }
	| { type: 'turn'; a: number; b: number }
	| { type: 'make-ten'; a: number; b: number }
	| { type: 'doubles'; a: number };

export type AddStep = Step<AddProblem, AddDemo>;

const marbles = (k: number) => `${k} ${k === 1 ? 'canica' : 'canicas'}`;

const upFrom = (from: number, k: number) => Array.from({ length: k }, (_, i) => from + i + 1).join(', ');

/** Making ten (S3). Never refers to a picture, so it holds at every support level. */
function makeTenHint(p: Extract<AddProblem, { type: 'make-ten' }>, mistake: AddMistake): string {
	const { big, small, need } = makeTen(p);
	const first = `Primero completa la decena: ${big} + ${need} = 10.`;
	switch (mistake) {
		case 'add:ignored-ten':
			return `Te has olvidado de la decena: ${p.a} + ${p.b} es más que 10. ${first} Luego suma lo que queda del ${small}.`;
		case 'add:wrong-split':
			return `Cuidado: para completar la decena gastas ${need} del ${small}. ¿Cuánto queda del ${small}? Súmalo al 10.`;
		case 'add:subtracted':
			return `El signo + significa juntar: el resultado es más grande que los dos números. ${first} Luego suma lo que queda del ${small}.`;
		case 'add:off-by-one':
			return `Casi. ${first} Luego suma lo que queda del ${small}.`;
		default:
			return `Completa la decena: ¿cuánto le falta al ${big} para llegar a 10? Quítalo del ${small} y suma lo que queda.`;
	}
}

/** Doubles and near-doubles (S3), from the smaller double. Never refers to a picture. */
function doubleHint(p: Extract<AddProblem, { type: 'double' }>, mistake: AddMistake): string {
	const s = Math.min(p.a, p.b);
	if (!p.near)
		return mistake === 'add:double-mix'
			? `Es un doble: ${s} y otros ${s}. Tienes que sumar el ${s} dos veces.`
			: `Es un doble: ${s} y otros ${s}. Empieza en ${s} y cuenta ${s} más.`;
	switch (mistake) {
		case 'add:double-mix':
			return `Casi es un doble, pero no del todo: piensa en ${s} + ${s} y suma uno más.`;
		case 'add:subtracted':
			return `El signo + significa juntar: el resultado es más grande que los dos números. Piensa en ${s} + ${s} y suma uno más.`;
		default:
			return `Es casi un doble: piensa en ${s} + ${s} y suma uno más.`;
	}
}

function hintFor(p: AddProblem, mistake: AddMistake, support: Support): string {
	if (p.type === 'make-ten') return makeTenHint(p, mistake);
	if (p.type === 'double') return doubleHint(p, mistake);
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
		return `Desde ${p.part} hasta ${p.whole} ${c === 1 ? 'falta' : 'faltan'} ${c}: ${upFrom(p.part, c)}. Son amigos: ${p.part} + ${c} = ${p.whole}.`;
	if (p.type === 'make-ten') {
		const { big, small, need, rest } = makeTen(p);
		return `Completamos la decena: ${big} + ${need} = 10. Del ${small} ${rest === 1 ? 'queda' : 'quedan'} ${rest}: 10 + ${rest} = ${c}. Así que ${p.a} + ${p.b} = ${c}.`;
	}
	if (p.type === 'double') {
		const s = Math.min(p.a, p.b);
		return p.near ? `${s} + ${s} = ${2 * s}, y uno más: ${p.a} + ${p.b} = ${c}.` : `Es un doble: ${p.a} + ${p.b} = ${c}.`;
	}
	const [big, small] = addends(p);
	const steps = `Empezamos en ${big} y contamos ${small} más: ${upFrom(big, small)}.`;
	if (p.type === 'turn') return `${p.b} + ${p.a} = ${c}, y al dar la vuelta la suma no cambia: ${p.a} + ${p.b} = ${c}.`;
	if (p.type === 'join') return `${steps} ¡Hay ${c} en total! ${p.a} + ${p.b} = ${c}.`;
	return `${steps} ${p.a} + ${p.b} = ${c}.`;
}

/** Adding within 10 (S1) and within 20 (S3). No written work. */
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
	demoNeedsDone: (w) => w.type === 'frame' || w.type === 'track' || w.type === 'make-ten',
	refuerzo(p) {
		const [a, b] = p.type === 'bond' ? addends(p) : [p.a, p.b];
		const text =
			p.type === 'bond'
				? `Vamos a contar: hay ${a} canicas azules. ¿Cuántas faltan para llenar el marco?`
				: `Vamos a juntar ${a === 1 || b === 1 ? `${marbles(a)} y ${marbles(b)}` : `${a} y ${b} canicas`}. Toca cada una para contarlas.`;
		return { kind: 'explore', text, widget: { type: 'frame', a, b } };
	},
	checkInText: 'Piensa y responde.'
};
