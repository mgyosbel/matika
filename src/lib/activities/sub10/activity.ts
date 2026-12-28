import { answerOf, diagnoseSub, feminine, SUB10_MISTAKES, type SubMistake, type SubProblem, type Thing } from '$lib/math/subtraction10';
import type { Activity, Step, Support } from '$lib/engine/types';

/**
 * Demo Widgets: a ten-frame to take objects away from one by one, a number track to hop back along,
 * a fact family (the same three numbers in two sums and two subtractions), and two ten-frames to compare.
 */
export type SubDemo =
	| { type: 'take'; a: number; b: number; thing?: Thing }
	| { type: 'back'; a: number; b: number }
	| { type: 'family'; a: number; b: number }
	| { type: 'compare'; a: number; b: number };

export type SubStep = Step<SubProblem, SubDemo>;

const downFrom = (from: number, k: number) => Array.from({ length: k }, (_, i) => from - i - 1).join(', ');
const upFrom = (from: number, k: number) => Array.from({ length: k }, (_, i) => from + i + 1).join(', ');
const hops = (k: number) => `${k} ${k === 1 ? 'salto' : 'saltos'}`;

function smaller(p: SubProblem): string {
	switch (p.type) {
		case 'missing':
			return `Buscamos lo que le falta al ${p.b} para llegar a ${p.a}: es más pequeño que ${p.a}.`;
		case 'story':
			return `En este problema se quita algo: quedan menos de ${p.a}.`;
		case 'compare':
			return `Buscamos la diferencia entre ${p.a} y ${p.b}: es más pequeña que ${p.a}.`;
		case 'take':
			return `${feminine(p) ? 'Las tachadas' : 'Los tachados'} se quitan: quedan menos de ${p.a}.`;
		default:
			return `El signo − significa quitar: el resultado es más pequeño que ${p.a}.`;
	}
}

function hintFor(p: SubProblem, mistake: SubMistake, support: Support): string {
	const { a, b } = p;
	const f = feminine(p);
	const los = f ? 'las' : 'los';
	const cuantos = f ? 'cuántas' : 'cuántos';
	const uno = f ? 'una' : 'uno';
	const tachados = f ? 'tachadas' : 'tachados';
	switch (mistake) {
		case 'sub10:counted-start':
			return `El ${a} no se cuenta: es donde empiezas. El primer salto te lleva al ${a - 1}.`;
		case 'sub10:off-by-one':
			if (p.type === 'take')
				return support === 'paper'
					? `Te has saltado ${uno} o has contado ${uno} dos veces. Cuenta otra vez, despacio, ${los} que no has tachado.`
					: `Te has saltado ${uno} o has contado ${uno} dos veces. Cuenta otra vez, despacio, solo ${los} que no están ${tachados}.`;
			if (p.type === 'missing') return `Casi. Empieza en ${b} y cuenta hacia delante hasta ${a}, contando los saltos con los dedos.`;
			return `Casi. Empieza en ${a} y da ${hops(b)} hacia atrás, contándolos con los dedos.`;
		case 'sub10:added':
			return `Parece que has sumado. ${smaller(p)}`;
		case 'sub10:swapped':
			if (p.type === 'missing') return `${b} es lo que ya tienes. Buscamos lo que falta para llegar a ${a}.`;
			if (p.type === 'compare') return `${b} es el número más pequeño. La pregunta es ${cuantos} más hay: la diferencia entre ${a} y ${b}.`;
			return `${b} es lo que se quita. La pregunta es ${cuantos} quedan.`;
		case 'sub10:compare-larger':
			return `${a} es el número más grande, pero no preguntan ${cuantos} hay: preguntan ${cuantos} más. Quita ${b} a ${a}.`;
		default:
			if (p.type === 'take')
				return support === 'paper' ? `Dibuja ${a}, tacha ${b} y cuenta ${los} que quedan.` : `Cuenta solo ${los} que no están ${tachados}.`;
			if (p.type === 'missing') return `Cuenta desde ${b} hasta ${a}: ¿cuántos saltos das?`;
			if (p.type === 'family') return `Piensa en la suma: ¿qué número más ${b} da ${a}? Ese número es lo que queda al quitar ${b} a ${a}.`;
			if (p.type === 'compare')
				return support === 'guided'
					? `Empareja uno a uno: ${a} arriba y ${b} abajo. ¿${f ? 'Cuántas' : 'Cuántos'} de arriba se quedan sin pareja?`
					: `¿Cuánto le falta al ${b} para llegar a ${a}? Esa es la diferencia.`;
			return `Empieza en ${a} y cuenta ${b} hacia atrás.`;
	}
}

export function workedSub(p: SubProblem): string {
	const { a, b } = p;
	const c = answerOf(p);
	const eq = `${a} − ${b} = ${c}.`;
	switch (p.type) {
		case 'take':
			return `Había ${a} y quitamos ${b}: quedan ${c}. ${eq}`;
		case 'missing':
			return `Desde ${b} hasta ${a} faltan ${c}: ${upFrom(b, c)}. ${b} + ${c} = ${a}, así que ${eq}`;
		case 'family':
			return `${c} + ${b} = ${a}, así que ${eq}`;
		case 'compare':
			return `${eq} Hay ${c} más.`;
		default:
			return `Empezamos en ${a} y contamos ${b} hacia atrás: ${downFrom(a, b)}. ${eq}`;
	}
}

/** Subtracting within 10 (S2). No written work. */
export const subtraction10: Activity<SubProblem, SubDemo, null> = {
	id: 'sub10',
	mistakes: SUB10_MISTAKES,
	initialWork: () => null,
	key: (p) =>
		Object.entries(p)
			.sort(([a], [b]) => a.localeCompare(b))
			.map(([k, v]) => `${k}=${v}`)
			.join(';'),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseSub(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as SubMistake, support),
	worked: workedSub,
	demoNeedsDone: (w) => w.type === 'take' || w.type === 'back',
	refuerzo: (p) => ({
		kind: 'explore',
		text: `Vamos a quitar: hay ${p.a} canicas. Quita ${p.b} y cuenta las que quedan.`,
		widget: { type: 'take', a: p.a, b: p.b }
	}),
	checkInText: 'Piensa y responde.'
};
