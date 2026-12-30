import type { Activity, Step } from '$lib/engine/types';
import {
	MULTIPLY_MISTAKES,
	answerOfMultiply,
	diagnoseMultiply,
	isCorrectMultiply,
	multiplyKey,
	multiplySpoken,
	rawProduct,
	type MultiplyAnswer,
	type MultiplyMistake,
	type MultiplyProblem
} from '$lib/math/fraction-multiply';
import { fractionWords } from '$lib/math/fractions';

export type MultiplyDemo =
	| { type: 'whole'; whole: number; num: number; den: number; caption?: string }
	| { type: 'fraction'; a: number; b: number; c: number; d: number; caption?: string };

export type MultiplyStep = Step<MultiplyProblem, MultiplyDemo>;

export function questionOf(p: MultiplyProblem): string {
	if (p.story) {
		return p.simplify ? `${p.story.prompt} ${p.story.ask} Simplifica el resultado.` : `${p.story.prompt} ${p.story.ask}`;
	}
	if (p.type === 'whole') {
		return p.simplify ? 'Multiplica el número por la fracción y simplifica el resultado.' : 'Multiplica el número por la fracción.';
	}
	return p.simplify ? 'Multiplica las fracciones y simplifica el resultado.' : 'Multiplica las fracciones.';
}

function hintFor(p: MultiplyProblem, mistake: MultiplyMistake): string {
	switch (mistake) {
		case 'fraction-multiply:multiplied-whole-both':
			return '¡Ojo! El número entero solo multiplica al numerador (arriba). El denominador (abajo) no cambia.';
		case 'fraction-multiply:added-instead':
			return 'Fíjate en el signo: es una multiplicación (×), no una suma.';
		case 'fraction-multiply:kept-denominator':
			return 'Cuando multiplicas dos fracciones, también tienes que multiplicar los denominadores.';
		case 'fraction-multiply:not-simplified':
			return 'Tu fracción es equivalente, pero todavía se puede simplificar. Divide el numerador y el denominador por el mismo número.';
		case 'fraction-multiply:wrong-numerator':
			return p.type === 'whole'
				? 'El denominador está bien. Multiplica el número entero por el numerador.'
				: 'El denominador está bien. Vuelve a multiplicar los numeradores (arriba).';
		case 'fraction-multiply:wrong-denominator':
			return p.type === 'whole'
				? 'El numerador está bien. Recuerda que el denominador se queda igual.'
				: 'El numerador está bien. Vuelve a multiplicar los denominadores (abajo).';
		case 'fraction-multiply:unknown':
			return p.type === 'whole'
				? 'Multiplica el número entero por el numerador y deja el mismo denominador.'
				: 'Multiplica numerador por numerador y denominador por denominador.';
	}
}

export function workedMultiply(p: MultiplyProblem): string {
	const raw = rawProduct(p);
	const ans = answerOfMultiply(p);
	if (p.type === 'whole') {
		const base = `Multiplicamos ${p.whole} por el numerador ${p.num} y dejamos el denominador ${p.den}: ${raw.num}/${raw.den}.`;
		return p.simplify && raw.num !== ans.num
			? `${base} Simplificando queda ${fractionWords(ans.num, ans.den)}.`
			: `${base} El resultado es ${fractionWords(ans.num, ans.den)}.`;
	}
	const base = `Multiplicamos arriba (${p.a} × ${p.c} = ${raw.num}) y abajo (${p.b} × ${p.d} = ${raw.den}): ${raw.num}/${raw.den}.`;
	return p.simplify && raw.num !== ans.num
		? `${base} Simplificando queda ${fractionWords(ans.num, ans.den)}.`
		: `${base} El resultado es ${fractionWords(ans.num, ans.den)}.`;
}

function refuerzoFor(p: MultiplyProblem): MultiplyStep {
	if (p.type === 'whole') {
		return {
			kind: 'explore',
			text: `Repetimos ${fractionWords(p.num, p.den)} un total de ${p.whole} veces. El denominador (${p.den}) no cambia.`,
			widget: {
				type: 'whole',
				whole: p.whole,
				num: p.num,
				den: p.den,
				caption: `${p.whole} × ${p.num} = ${p.whole * p.num} partes de ${p.den}`
			}
		};
	}
	return {
		kind: 'explore',
		text: `En la cuadrícula pintamos ${fractionWords(p.a, p.b)} de las columnas y ${fractionWords(p.c, p.d)} de las filas. Las casillas donde coinciden son la respuesta.`,
		widget: {
			type: 'fraction',
			a: p.a,
			b: p.b,
			c: p.c,
			d: p.d,
			caption: `${p.a * p.c} casillas de ${p.b * p.d}`
		}
	};
}

export const fractionMultiply: Activity<MultiplyProblem, MultiplyDemo, null, MultiplyAnswer> = {
	id: 'fraction-multiply',
	mistakes: MULTIPLY_MISTAKES,
	initialWork: () => null,
	key: multiplyKey,
	isCorrect: isCorrectMultiply,
	diagnose: (p, { answer }) => diagnoseMultiply(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as MultiplyMistake),
	worked: workedMultiply,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Multiplica y escribe la fracción.'
};

export { multiplySpoken, answerOfMultiply };
