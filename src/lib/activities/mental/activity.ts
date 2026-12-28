import {
	answerOf,
	diagnoseMental,
	jumpsOf,
	MENTAL_MISTAKES,
	roundUp,
	tenAbove,
	tenBelow,
	type MentalMistake,
	type MentalProblem
} from '$lib/math/mental';
import { opSign } from '$lib/math/format';
import type { Activity, Step, Support } from '$lib/engine/types';

/** Demo Widget: a problem with its strategy drawn as jumps on an empty number line, all labelled. */
export type MentalDemo = MentalProblem;

export type MentalStep = Step<MentalProblem, MentalDemo>;

const tens = (n: number) => (n === 1 ? '1 decena' : `${n} decenas`);
/** «hay 1» / «hay 3» reads right either way; these agree with their number. */
const falta = (n: number) => (n === 1 ? 'falta 1' : `faltan ${n}`);
const queda = (n: number) => (n === 1 ? 'queda 1' : `quedan ${n}`);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** The calculation as written: «47 + 9», «el doble de 30», «52 − 48». */
export function question(p: MentalProblem): string {
	switch (p.type) {
		case 'double':
			return `el doble de ${p.n}`;
		case 'half':
			return `la mitad de ${p.n}`;
		case 'difference':
			return `${p.a} − ${p.b}`;
		default:
			return `${p.a} ${opSign(p.op)} ${p.b}`;
	}
}

/** The text in front of the answer box: «47 + 9 =», «El doble de 30 es». */
export const entryText = (p: MentalProblem) => (p.type === 'double' || p.type === 'half' ? `${cap(question(p))} es` : `${question(p)} =`);

/** The strategy in words, without the answer. */
function strategy(p: MentalProblem): string {
	switch (p.type) {
		case 'tens':
			return p.op === '+'
				? `Sumar ${p.b} es sumar ${tens(p.b / 10)}: las unidades no cambian.`
				: `Restar ${p.b} es quitar ${tens(p.b / 10)}: las unidades no cambian.`;
		case 'bridge':
			return p.op === '+'
				? `Primero completa la decena: del ${p.a} al ${tenAbove(p.a)} ${falta(tenAbove(p.a) - p.a)}. Luego suma lo que queda del ${p.b}.`
				: `Primero baja al ${tenBelow(p.a)}: quita ${p.a - tenBelow(p.a)}. Luego quita lo que queda del ${p.b}.`;
		case 'compensate':
			return p.op === '+'
				? `Sumar ${p.b} es sumar ${roundUp(p.b)} y quitar 1, porque ${p.b} es 1 menos que ${roundUp(p.b)}.`
				: `Restar ${p.b} es restar ${roundUp(p.b)} y sumar 1, porque al restar ${roundUp(p.b)} quitas 1 de más.`;
		case 'double':
			return `El doble de ${p.n} es ${p.n} + ${p.n}.`;
		case 'half':
			return `La mitad de ${p.n} es el número que, sumado dos veces, da ${p.n}.`;
		case 'split':
			return p.op === '+'
				? `Suma primero las decenas: ${p.a} + ${tenBelow(p.b)}. Luego suma las unidades: ${p.b % 10}.`
				: `Resta primero las decenas: ${p.a} − ${tenBelow(p.b)}. Luego resta las unidades: ${p.b % 10}.`;
		case 'difference':
			return `Cuenta hacia delante desde el ${p.b}: primero hasta el ${tenAbove(p.b)} y luego hasta el ${p.a}. Lo que has avanzado es la diferencia.`;
	}
}

function mistakeText(p: MentalProblem, m: MentalMistake): string {
	switch (m) {
		case 'mental:compensate-wrong-way':
			if (p.type !== 'compensate') break;
			return p.op === '+'
				? `Cuidado: al sumar ${roundUp(p.b)} sumas 1 de más, así que luego hay que quitar 1.`
				: `Cuidado: al restar ${roundUp(p.b)} quitas 1 de más, así que luego hay que sumar 1.`;
		case 'mental:forgot-compensate':
			if (p.type !== 'compensate') break;
			return p.op === '+'
				? `Sumar ${roundUp(p.b)} es 1 más que sumar ${p.b}: después hay que quitar 1.`
				: `Restar ${roundUp(p.b)} es quitar 1 más que restar ${p.b}: después hay que sumar 1.`;
		case 'mental:off-by-one':
			if (p.type === 'bridge') {
				const first = p.op === '+' ? tenAbove(p.a) - p.a : p.a - tenBelow(p.a);
				const ten = p.op === '+' ? tenAbove(p.a) : tenBelow(p.a);
				return `Cuenta bien: del ${p.a} al ${ten} van ${first}, así que del ${p.b} te ${queda(p.b - first)} por ${p.op === '+' ? 'sumar' : 'quitar'}.`;
			}
			if (p.type === 'difference')
				return `Cuenta los saltos, no los números: empieza a contar después del ${p.b}. ${strategy(p)}`;
			break;
		case 'mental:lost-ten':
			if (p.type === 'double' || p.type === 'half' || p.type === 'difference') break;
			return `${p.op === '+' ? 'Te falta una decena' : 'Has quitado una decena de menos'}: revisa las decenas. ${strategy(p)}`;
		case 'mental:tens-as-units':
			if (p.type !== 'tens') break;
			return `El ${p.b} ${p.b === 10 ? 'es' : 'son'} ${tens(p.b / 10)}, no unidades: ${p.op === '+' ? 'suma' : 'quita'} ${p.b / 10} a la cifra de las decenas.`;
		case 'mental:double-half-mixup':
			if (p.type === 'double') return `Te pido el doble, que es más que ${p.n}. ${strategy(p)}`;
			if (p.type === 'half') return `Te pido la mitad, que es menos que ${p.n}. ${strategy(p)}`;
			break;
	}
	return strategy(p);
}

function hintFor(p: MentalProblem, m: MentalMistake, support: Support): string {
	const tail: Record<Support, string> = {
		guided: ' Mira los saltos de la recta.',
		independent: '',
		paper: ' Dibuja los saltos en tu cuaderno.'
	};
	return mistakeText(p, m) + tail[support];
}

export function workedMental(p: MentalProblem): string {
	const ans = answerOf(p);
	const done = `Así que ${question(p)} = ${ans}.`;
	const s = (op: '+' | '-') => opSign(op);
	switch (p.type) {
		case 'tens': {
			const path = [p.a, ...jumpsOf(p).map((j) => j.to)].join(', ');
			return `${p.op === '+' ? `Sumar ${p.b} es sumar` : `Restar ${p.b} es quitar`} ${tens(p.b / 10)}: ${path}. ${done}`;
		}
		case 'bridge': {
			const [j1, j2] = jumpsOf(p);
			const d1 = Math.abs(j1.to - j1.from);
			const d2 = Math.abs(j2.to - j2.from);
			const start = p.op === '+' ? 'Primero completamos la decena' : `Primero bajamos al ${j1.to}`;
			return `${start}: ${p.a} ${s(p.op)} ${d1} = ${j1.to}. ${cap(queda(d2))}: ${j1.to} ${s(p.op)} ${d2} = ${ans}. ${done}`;
		}
		case 'compensate': {
			const r = roundUp(p.b);
			const mid = p.op === '+' ? p.a + r : p.a - r;
			return p.op === '+'
				? `Sumar ${p.b} es sumar ${r} y quitar 1: ${p.a} + ${r} = ${mid}, y ${mid} − 1 = ${ans}. ${done}`
				: `Restar ${p.b} es restar ${r} y sumar 1: ${p.a} − ${r} = ${mid}, y ${mid} + 1 = ${ans}. ${done}`;
		}
		case 'double':
			return `El doble de ${p.n} es ${p.n} + ${p.n} = ${ans}.`;
		case 'half':
			return `La mitad de ${p.n} es ${ans}, porque ${ans} + ${ans} = ${p.n}.`;
		case 'split': {
			const mid = p.op === '+' ? p.a + tenBelow(p.b) : p.a - tenBelow(p.b);
			return `Primero las decenas: ${p.a} ${s(p.op)} ${tenBelow(p.b)} = ${mid}. Luego las unidades: ${mid} ${s(p.op)} ${p.b % 10} = ${ans}. ${done}`;
		}
		case 'difference': {
			const ten = tenAbove(p.b);
			const [x, y] = [ten - p.b, p.a - ten];
			return `Contamos hacia delante desde el ${p.b}: del ${p.b} al ${ten} hay ${x}, y del ${ten} al ${p.a} hay ${y}. ${x} + ${y} = ${ans}, así que ${question(p)} = ${ans}.`;
		}
	}
}

/** Mental calculation within 100 (S8): each strategy drawn as jumps on an empty number line. No written work. */
export const mental: Activity<MentalProblem, MentalDemo, null> = {
	id: 'mental',
	mistakes: MENTAL_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(Object.entries(p).sort(([a], [b]) => a.localeCompare(b))),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseMental(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as MentalMistake, support),
	worked: workedMental,
	demoNeedsDone: () => false,
	refuerzo: (p) => ({ kind: 'explore', text: workedMental(p), widget: p }),
	checkInText: 'Calcula de cabeza, con los saltos que has aprendido.'
};

/** The point a Guided number line shows as "?": the answer, except when counting on, where the answer is the jumps. */
export const hiddenPoint = (p: MentalProblem): number | null => (p.type === 'difference' ? null : answerOf(p));
