import type { Activity, Step } from '$lib/engine/types';
import { formatNumber } from '$lib/math/format';
import {
	answerOf,
	columnSteps,
	diagnoseLongMul,
	digitsOf,
	estimateOf,
	LONG_MUL_MISTAKES,
	storyText,
	type LongMulMistake,
	type LongMulProblem
} from '$lib/math/long-multiplication';
import { PLACE_NAMES, placeCount } from '$lib/math/place-value';

/** Demo Widgets: b rows of a as base-10 blocks (a whole picture, nothing to tap), or b × a worked in columns. */
export type LongMulDemo = { type: 'blocks'; a: number; b: number } | { type: 'column'; a: number; b: number };

export type LongMulStep = Step<LongMulProblem, LongMulDemo>;

const n = formatNumber;

/** The factor the child multiplies: a itself, or a rounded to the hundred when estimating. */
export const factorOf = (p: LongMulProblem) => (p.type === 'estimate' ? estimateOf(p.a) : p.a);

/** Whole tens or hundreds: its place (1 or 2) and how many; null for any other number. */
function wholePlace(x: number): { place: 1 | 2; k: number } | null {
	if (x % 100 === 0 && x < 1000) return { place: 2, k: x / 100 };
	if (x % 10 === 0 && x < 100) return { place: 1, k: x / 10 };
	return null;
}

/** The question in a line: «3 × 27 =», or for an estimate «3 × 212 es más o menos». */
export const questionOf = (p: LongMulProblem) => (p.type === 'estimate' ? `${p.b} × ${n(p.a)} es más o menos` : `${p.b} × ${n(p.a)} =`);

/** The first step of the algorithm, true for any problem. */
function startHint(a: number, b: number): string {
	const [s, next] = columnSteps(a, b);
	const carry = s.carryOut > 0 ? ` Escribe el ${s.write} y te llevas ${s.carryOut}.` : ` Escribe el ${s.write}.`;
	const then = next ? ` Luego multiplica las ${PLACE_NAMES[1]}${s.carryOut > 0 ? ' y suma lo que te llevas' : ''}.` : '';
	return `Empieza por las unidades: ${b} × ${s.digit} = ${s.fact}.${carry}${then}`;
}

/** The hint for any wrong answer that no faulty algorithm explains. It never refers to a picture or the sheet. */
function generalHint(p: LongMulProblem): string {
	const { a, b } = p;
	switch (p.type) {
		case 'tens': {
			const w = wholePlace(a)!;
			return `${a} son ${placeCount(w.k, w.place)}. Multiplica ${b} × ${w.k}: te salen ${PLACE_NAMES[w.place]}.`;
		}
		case 'split': {
			const t = a - (a % 10);
			return `Separa el ${a} en ${t} y ${a % 10}: calcula ${b} × ${t} y ${b} × ${a % 10}, y luego suma los dos resultados.`;
		}
		case 'estimate':
			return `Redondea el ${n(a)} a la centena más cercana: ${estimateOf(a)}. Luego calcula ${b} × ${estimateOf(a)}.`;
		case 'story':
			return `Son ${b} veces ${n(a)}: es ${b} × ${n(a)}. ${startHint(a, b)}`;
		case 'column':
			return startHint(a, b);
	}
}

/** Hints never refer to a picture or the column sheet, so they hold at every support level. */
export function hintFor(p: LongMulProblem, mistake: LongMulMistake): string {
	const b = p.b;
	const x = factorOf(p);
	const steps = columnSteps(x, b);
	const carry = steps.find((s) => s.carryOut > 0 && s.place < steps.length - 1);
	const carried = steps.find((s) => s.carryIn > 0);
	switch (mistake) {
		case 'long-multiplication:forgot-carry':
			if (!carry) break;
			return `Casi. En las ${PLACE_NAMES[carry.place]}, ${b} × ${carry.digit} = ${carry.fact}: escribes el ${carry.write} y te llevas ${carry.carryOut}. No olvides sumar ${carry.carryOut} después de multiplicar las ${PLACE_NAMES[carry.place + 1]}.`;
		case 'long-multiplication:carry-before-multiply':
			if (!carried) break;
			return `Primero se multiplica y después se suma lo que te llevas. En las ${PLACE_NAMES[carried.place]}: ${b} × ${carried.digit} = ${carried.fact}, y luego más ${carried.carryIn}.`;
		case 'long-multiplication:carry-written':
			if (!carry) break;
			return `En cada columna se escribe una sola cifra. ${b} × ${carry.digit} = ${carry.fact}: escribes el ${carry.write} y te llevas ${carry.carryOut}: escríbelo pequeño encima de la columna siguiente.`;
		case 'long-multiplication:units-only':
			if (steps.length < 2) break;
			return `Hay que multiplicar por ${b} todas las cifras del ${n(x)}, no solo las unidades: también ${steps.length > 2 ? 'las decenas y las centenas' : 'las decenas'}.`;
		case 'long-multiplication:lost-zeros': {
			const w = wholePlace(x);
			if (!w) break;
			return `Cuidado con los ceros: ${n(x)} ${w.k === 1 ? 'es' : 'son'} ${placeCount(w.k, w.place)}. ${b} veces ${placeCount(w.k, w.place)} son ${b * w.k} ${PLACE_NAMES[w.place]}, no ${b * w.k} unidades.`;
		}
		case 'long-multiplication:table-fact-units':
		case 'long-multiplication:table-fact-tens':
		case 'long-multiplication:table-fact-hundreds': {
			const place = ['long-multiplication:table-fact-units', 'long-multiplication:table-fact-tens', 'long-multiplication:table-fact-hundreds'].indexOf(mistake);
			const s = steps[place];
			if (!s) break;
			return `Revisa la tabla en las ${PLACE_NAMES[place]}: ${b} × ${s.digit} = ${s.fact}.`;
		}
		case 'long-multiplication:wrong-op':
			return `El signo × significa «veces»: ${b} × ${n(x)} son ${b} veces ${n(x)}, no ${n(x)} + ${b}.`;
	}
	return generalHint(p);
}

/** The column algorithm told step by step, ending at the product. */
function workedColumn(a: number, b: number): string {
	const steps = columnSteps(a, b);
	const said = steps.map((s, i) => {
		const last = i === steps.length - 1;
		const where = `En las ${PLACE_NAMES[s.place]}, ${b} × ${s.digit} = ${s.fact}`;
		const plus = s.carryIn > 0 ? ` y ${s.carryIn} que nos llevábamos son ${s.value}` : '';
		if (last) return `${where}${plus}: escribimos ${s.value}.`;
		return `${where}${plus}: escribimos el ${s.write}${s.carryOut > 0 ? ` y nos llevamos ${s.carryOut}` : ''}.`;
	});
	return `${b} × ${n(a)}. ${said.join(' ')} ¡Son ${n(a * b)}!`;
}

export function workedLongMul(p: LongMulProblem): string {
	const { a, b } = p;
	const c = n(answerOf(p));
	switch (p.type) {
		case 'tens': {
			const w = wholePlace(a)!;
			return `${a} son ${placeCount(w.k, w.place)}. ${b} × ${w.k} = ${b * w.k}, así que ${b} × ${a} son ${b * w.k} ${PLACE_NAMES[w.place]}. ¡Son ${c}!`;
		}
		case 'split': {
			const t = a - (a % 10);
			const u = a % 10;
			return `${b} × ${a} = ${b} × ${t} + ${b} × ${u}. ${b} × ${t} = ${b * t} y ${b} × ${u} = ${b * u}. ${b * t} + ${b * u} = ${c}. ¡Son ${c}!`;
		}
		case 'estimate': {
			const e = estimateOf(a);
			return `${n(a)} está cerca de ${e}. ${b} × ${e} = ${c}. Así que ${b} × ${n(a)} es más o menos ${c}.`;
		}
		case 'story':
			return `Son ${b} veces ${n(a)}: ${workedColumn(a, b)}`;
		case 'column':
			return workedColumn(a, b);
	}
}

/** The concrete Refuerzo: b rows of blocks while they fit (up to two digits, or whole hundreds), else the sum in columns played step by step. */
export function refuerzoOf(p: LongMulProblem): LongMulStep {
	const x = factorOf(p);
	const { b } = p;
	if (x < 100 || x % 100 === 0) {
		const parts = digitsOf(x)
			.map((d, place) => (d ? placeCount(d, place) : ''))
			.filter(Boolean)
			.reverse()
			.join(' y ');
		return {
			kind: 'explore',
			text: `Vamos a verlo con bloques: ${b} filas de ${n(x)}. En cada fila hay ${parts}. Junta las piezas iguales de todas las filas: con 10 unidades se hace 1 decena, y con 10 decenas, 1 centena.`,
			widget: { type: 'blocks', a: x, b }
		};
	}
	return {
		kind: 'explore',
		text: `Vamos a verlo paso a paso: ${b} × ${n(x)} en columna. Multiplica cada cifra por ${b}, empezando por las unidades, y suma después lo que te llevas.`,
		widget: { type: 'column', a: x, b }
	};
}

/** Multiplying by one digit (X7): whole tens, splitting, the column algorithm, estimating and word problems. */
export const longMultiplication: Activity<LongMulProblem, LongMulDemo, null> = {
	id: 'long-multiplication',
	mistakes: LONG_MUL_MISTAKES,
	initialWork: () => null,
	key: (p) => `${p.type}:${p.b}x${p.a}${p.type === 'story' ? `:${p.story}` : ''}`,
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseLongMul(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as LongMulMistake),
	worked: workedLongMul,
	refuerzo: refuerzoOf,
	checkInText: 'Piensa y responde.'
};

export { storyText };
