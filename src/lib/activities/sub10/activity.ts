import { answerOf, crossTen, diagnoseSub, feminine, SUB10_MISTAKES, type SubMistake, type SubProblem, type Thing } from '$lib/math/subtraction10';
import type { Activity, Step, Support } from '$lib/engine/types';

/**
 * Demo Widgets: a ten-frame (two past 10) to take objects away from one by one, a number track to hop back along,
 * a fact family (the same three numbers in two sums and two subtractions), two ten-frames to compare,
 * and crossing back through ten in two moves (down to 10, then the rest).
 */
export type SubDemo =
	| { type: 'take'; a: number; b: number; thing?: Thing }
	| { type: 'back'; a: number; b: number }
	| { type: 'family'; a: number; b: number }
	| { type: 'compare'; a: number; b: number }
	| { type: 'cross'; a: number; b: number };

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

/** Crossing back through ten (S3). Never refers to a picture, so it holds at every support level. */
function crossHint(p: Extract<SubProblem, { type: 'cross' }>, mistake: SubMistake): string {
	const { a, b } = p;
	const { down } = crossTen(p);
	const first = `Primero baja al 10: ${a} − ${down} = 10.`;
	switch (mistake) {
		case 'sub10:ignored-ten':
			return `No te olvides de la decena: ${a} es 10 y ${down}. ${first} Luego quita lo que queda del ${b}.`;
		case 'sub10:wrong-split':
			return `Cuidado: para bajar al 10 ${down === 1 ? 'se usa' : 'se usan'} ${down} del ${b}. Desde el 10 quita solo lo que queda del ${b}.`;
		case 'sub10:added':
			return `Parece que has sumado. ${smaller(p)}`;
		case 'sub10:off-by-one':
			return `Casi. ${first} Luego quita lo que queda del ${b}.`;
		default:
			return `${first} Luego quita lo que queda del ${b}.`;
	}
}

function hintFor(p: SubProblem, mistake: SubMistake, support: Support): string {
	if (p.type === 'cross') return crossHint(p, mistake);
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
		case 'cross': {
			const { down, rest } = crossTen(p);
			return `Bajamos al 10: ${a} − ${down} = 10. Del ${b} ${rest === 1 ? 'queda' : 'quedan'} ${rest} por quitar: 10 − ${rest} = ${c}. Así que ${eq}`;
		}
		case 'take':
			return `Había ${a} y quitamos ${b}: ${c === 1 ? 'queda' : 'quedan'} ${c}. ${eq}`;
		case 'missing':
			return `Desde ${b} hasta ${a} ${c === 1 ? 'falta' : 'faltan'} ${c}: ${upFrom(b, c)}. ${b} + ${c} = ${a}, así que ${eq}`;
		case 'family':
			return `${c} + ${b} = ${a}, así que ${eq}`;
		case 'compare':
			return `${eq} Hay ${c} más.`;
		default:
			return `Empezamos en ${a} y contamos ${b} hacia atrás: ${downFrom(a, b)}. ${eq}`;
	}
}

/** Subtracting within 10 (S2) and within 20 (S3). No written work. */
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
	demoNeedsDone: (w) => w.type === 'take' || w.type === 'back' || w.type === 'cross',
	refuerzo: (p) => ({
		kind: 'explore',
		text: `Vamos a quitar: hay ${p.a} canicas. Quita ${p.b} y cuenta las que quedan.`,
		widget: { type: 'take', a: p.a, b: p.b }
	}),
	checkInText: 'Piensa y responde.'
};
