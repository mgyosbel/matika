import type { Activity, Step } from '$lib/engine/types';
import { formatNumber } from '$lib/math/format';
import {
	answerOf,
	columnSteps,
	diagnoseLongMul,
	digitsOf,
	estimateOf,
	faultyProducts,
	isX8,
	LONG_MUL_MISTAKES,
	partialProducts,
	roundTens,
	type LongMulX8Problem,
	storyText,
	type LongMulMistake,
	type LongMulProblem
} from '$lib/math/long-multiplication';
import { PLACE_NAMES, placeCount } from '$lib/math/place-value';

/**
 * Demo Widgets: b rows of a as base-10 blocks (a whole picture, nothing to tap), or b × a worked in columns; for X8,
 * the area of b × a split into b's tens and units, or the column with two partial products.
 */
export type LongMulDemo =
	| { type: 'blocks'; a: number; b: number }
	| { type: 'column'; a: number; b: number }
	| { type: 'area'; a: number; b: number }
	| { type: 'long'; a: number; b: number };

export type LongMulStep = Step<LongMulProblem, LongMulDemo>;

const n = formatNumber;

/** The factor the child multiplies: a itself, or a rounded to the hundred when estimating. */
export const factorOf = (p: LongMulProblem) => (p.type === 'estimate' || p.type === 'long-estimate' ? estimateOf(p.a) : p.a);

/** Whole tens or hundreds: its place (1 or 2) and how many; null for any other number. */
function wholePlace(x: number): { place: 1 | 2; k: number } | null {
	if (x % 100 === 0 && x < 1000) return { place: 2, k: x / 100 };
	if (x % 10 === 0 && x < 100) return { place: 1, k: x / 10 };
	return null;
}

/** The question in a line: «3 × 27 =», or for an estimate «3 × 212 es más o menos». */
export const questionOf = (p: LongMulProblem) => (p.type === 'estimate' || p.type === 'long-estimate' ? `${p.b} × ${n(p.a)} es más o menos` : `${p.b} × ${n(p.a)} =`);

/** The first step of the algorithm, true for any problem. */
function startHint(a: number, b: number): string {
	const [s, next] = columnSteps(a, b);
	const carry = s.carryOut > 0 ? ` Escribe el ${s.write} y te llevas ${s.carryOut}.` : ` Escribe el ${s.write}.`;
	const then = next ? ` Luego multiplica las ${PLACE_NAMES[1]}${s.carryOut > 0 ? ' y suma lo que te llevas' : ''}.` : '';
	return `Empieza por las unidades: ${b} × ${s.digit} = ${s.fact}.${carry}${then}`;
}

/** The hint for any wrong answer that no faulty algorithm explains. It never refers to a picture or the sheet. */
function generalHint(p: Exclude<LongMulProblem, LongMulX8Problem>): string {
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
	if (isX8(p)) return hintX8(p, mistake);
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
	if (isX8(p)) return workedX8(p);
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
	if (isX8(p)) return refuerzoX8(p);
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

/** X8's hint when no faulty algorithm explains the answer. It never refers to a picture or the column sheet. */
function generalX8(p: LongMulX8Problem): string {
	const { a, b } = p;
	const { units, tens } = partialProducts(a, b);
	const long = `Primero calcula ${units} × ${n(a)}. Luego ${tens} × ${n(a)}, que son decenas: se escribe un lugar a la izquierda. Al final suma los dos resultados.`;
	switch (p.type) {
		case 'partials':
			return `Separa el ${b} en ${b - units} y ${units}: calcula ${units} × ${n(a)} y ${b - units} × ${n(a)}, y luego suma los dos resultados.`;
		case 'long-estimate':
			return `Redondea: ${b} está cerca de ${roundTens(b)}, y ${n(a)}, de ${estimateOf(a)}. Luego calcula ${roundTens(b)} × ${estimateOf(a)}.`;
		case 'long-story':
			return `Son ${b} veces ${n(a)}: es ${b} × ${n(a)}. ${long}`;
		case 'long':
			return long;
	}
}

/** X8's hints: true for the problem whatever the support, never the product. */
function hintX8(p: LongMulX8Problem, mistake: LongMulMistake): string {
	const { a, b } = p;
	const { units, tens, first, second, shifted } = partialProducts(a, b);
	switch (mistake) {
		case 'long-multiplication:not-shifted':
			return `El ${tens} del ${b} ${tens === 1 ? 'es' : 'son'} ${placeCount(tens, 1)}: ${tens} × ${n(a)} = ${n(second)}, que son ${n(second)} decenas. Por eso se escribe un lugar a la izquierda, empezando debajo de las decenas.`;
		case 'long-multiplication:units-twice':
			return `La segunda fila es por el ${tens} de las decenas del ${b}, no otra vez por el ${units}: calcula ${tens} × ${n(a)}.`;
		case 'long-multiplication:carries-reused':
			return `Lo que te llevabas en la primera fila ya está sumado: no lo vuelvas a sumar. La segunda fila, la del ${tens} del ${b}, empieza sin llevadas: ${tens} × ${digitsOf(a)[0]} = ${tens * digitsOf(a)[0]}.`;
		case 'long-multiplication:partials-added-wrong':
			return `Revisa la suma de las dos filas: ${n(first)} + ${n(shifted)}. Suma desde las unidades y, si una columna pasa de 9, te llevas 1.`;
		case 'long-multiplication:lost-zeros': {
			if (p.type !== 'long-estimate') break;
			const rb = roundTens(b);
			const ra = estimateOf(a);
			return `Cuidado con los ceros: ${rb} ${rb === 10 ? 'es' : 'son'} ${placeCount(rb / 10, 1)} y ${ra} ${ra === 100 ? 'es' : 'son'} ${placeCount(ra / 100, 2)}. Calcula ${rb / 10} × ${ra / 100} y añade los tres ceros.`;
		}
		case 'long-multiplication:wrong-op':
			return `El signo × significa «veces»: ${b} × ${n(a)} son ${b} veces ${n(a)}, no ${n(a)} + ${b}.`;
		case 'long-multiplication:unknown':
			break;
		default: {
			const rows = [units, tens].filter((d) => faultyProducts({ type: 'column', a, b: d })[mistake].length > 0);
			if (rows.length === 0) break;
			return rows.map((d) => `En la fila del ${d}: ${hintFor({ type: 'column', a, b: d }, mistake).replace(/^Casi\. /, '')}`).join(' ');
		}
	}
	return generalX8(p);
}

/** X8 worked: the two partial products, the second shifted, and their sum, ending at the product. */
function workedX8(p: LongMulX8Problem): string {
	const { a, b } = p;
	const c = n(answerOf(p));
	if (p.type === 'long-estimate') {
		const rb = roundTens(b);
		const ra = estimateOf(a);
		return `${b} está cerca de ${rb}, y ${n(a)}, de ${ra}. ${rb} × ${ra} = ${c}. Así que ${b} × ${n(a)} es más o menos ${c}.`;
	}
	const { units, tens, first, second, shifted } = partialProducts(a, b);
	if (p.type === 'partials')
		return `${b} × ${n(a)} = ${units} × ${n(a)} + ${b - units} × ${n(a)}. ${units} × ${n(a)} = ${n(first)} y ${b - units} × ${n(a)} = ${n(shifted)}. ${n(first)} + ${n(shifted)} = ${c}. ¡Son ${c}!`;
	const column = `${b} × ${n(a)}. Primera fila, por ${placeCount(units, 0)}: ${units} × ${n(a)} = ${n(first)}. Segunda fila, por ${placeCount(tens, 1)}: ${tens} × ${n(a)} = ${n(second)}, escrito un lugar a la izquierda porque son decenas. Sumamos las dos filas: ${n(first)} + ${n(shifted)} = ${c}. ¡Son ${c}!`;
	return p.type === 'long-story' ? `Son ${b} veces ${n(a)}: ${column}` : column;
}

/** X8's Refuerzo: the area of b × a cut into b's tens and units, so each part is a multiplication X7 already knows. */
function refuerzoX8(p: LongMulX8Problem): LongMulStep {
	const { a, b } = p;
	const { units } = partialProducts(a, b);
	const lead =
		p.type === 'long-estimate'
			? `Para estimar, redondea: ${b} está cerca de ${roundTens(b)}, y ${n(a)}, de ${estimateOf(a)}. Y para multiplicar del todo, se hace por partes: `
			: 'Vamos a verlo por partes: ';
	return {
		kind: 'explore',
		text: `${lead}${b} × ${n(a)} es ${units} × ${n(a)} más ${b - units} × ${n(a)}. Calcula cada parte y suma los dos resultados.`,
		widget: { type: 'area', a, b }
	};
}

/** Multiplying by one digit (X7): whole tens, splitting, the column algorithm, estimating and word problems. */
export const longMultiplication: Activity<LongMulProblem, LongMulDemo, null> = {
	id: 'long-multiplication',
	mistakes: LONG_MUL_MISTAKES,
	initialWork: () => null,
	key: (p) => `${p.type}:${p.b}x${p.a}${p.type === 'story' || p.type === 'long-story' ? `:${p.story}` : ''}`,
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseLongMul(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as LongMulMistake),
	worked: workedLongMul,
	refuerzo: refuerzoOf,
	checkInText: 'Piensa y responde.'
};

export { storyText };
