import type { Activity, Step } from '$lib/engine/types';
import { fractionWords } from '$lib/math/fractions';
import {
	MIXED_MISTAKES,
	answerOfMixed,
	diagnoseMixed,
	isCorrectMixed,
	mixedKey,
	mixedWords,
	toImproper,
	type MixedAnswer,
	type MixedKind,
	type MixedMistake,
	type MixedProblem,
	type MixedVisual
} from '$lib/math/mixed-numbers';

export type MixedDemo = {
	kind: MixedKind;
	whole: number;
	num: number;
	den: number;
	visual: MixedVisual;
	caption?: string;
};

export type MixedStep = Step<MixedProblem, MixedDemo>;

export function questionOf(p: MixedProblem): string {
	if (p.story) return `${p.story.prompt} ${p.story.ask}`;
	return p.kind === 'to-mixed' ? 'Convierte la fracción impropia en número mixto.' : 'Convierte el número mixto en fracción impropia.';
}

function hintFor(p: MixedProblem, mistake: MixedMistake): string {
	const imp = toImproper(p);
	switch (mistake) {
		case 'mixed-numbers:kept-improper':
			return `Agrupa las partes en enteros completos de ${p.den} en ${p.den}. El numerador que sobra debe ser menor que ${p.den}.`;
		case 'mixed-numbers:wrong-whole':
			return `Divide el numerador entre el denominador: ${imp.num}\u00a0:\u00a0${p.den}. ¿Cuántas veces cabe entero?`;
		case 'mixed-numbers:wrong-remainder':
			return `La parte entera está bien. Ahora cuenta cuántas partes sueltas quedan de ${p.den}.`;
		case 'mixed-numbers:added-instead':
			return `Multiplica el número entero por el denominador (${p.whole} × ${p.den}) y luego suma el numerador (${p.num}).`;
		case 'mixed-numbers:forgot-numerator':
			return `¡Casi! Ya tienes los enteros (${p.whole} × ${p.den} = ${p.whole * p.den}). Ahora no olvides sumar ${p.num}.`;
		case 'mixed-numbers:wrong-denominator':
			return `El tamaño de cada parte no cambia: el denominador sigue siendo ${p.den}.`;
		case 'mixed-numbers:unknown':
			return p.kind === 'to-mixed'
				? `Cuenta cuántos enteros completos de ${p.den} partes hay y cuántas partes sobran.`
				: `Cada entero tiene ${p.den} partes. Multiplica ${p.whole} × ${p.den} y suma ${p.num}.`;
	}
}

export function workedMixed(p: MixedProblem): string {
	const imp = toImproper(p);
	if (p.kind === 'to-mixed') {
		return `Dividimos ${imp.num} entre ${p.den}: salen ${p.whole} enteros y sobra ${p.num}. El resultado es ${mixedWords(p.whole, p.num, p.den)}.`;
	}
	return `Multiplicamos ${p.whole} por ${p.den} (${p.whole * p.den}) y sumamos ${p.num}: ${imp.num}. El resultado es ${fractionWords(imp.num, p.den)}.`;
}

function refuerzoFor(p: MixedProblem): MixedStep {
	const imp = toImproper(p);
	return {
		kind: 'explore',
		text:
			p.kind === 'to-mixed'
				? `Cada entero tiene ${p.den} partes iguales. Con ${imp.num} partes formamos ${p.whole} enteros completos y sobran ${p.num} de ${p.den}.`
				: `Tenemos ${p.whole} enteros de ${p.den} partes y ${p.num} partes más: en total ${imp.num} partes de ${p.den}.`,
		widget: {
			kind: p.kind,
			whole: p.whole,
			num: p.num,
			den: p.den,
			visual: p.visual,
			caption: `${imp.num}/${p.den} = ${p.whole} ${p.num}/${p.den}`
		}
	};
}

export const mixedNumbers: Activity<MixedProblem, MixedDemo, null, MixedAnswer> = {
	id: 'mixed-numbers',
	mistakes: MIXED_MISTAKES,
	initialWork: () => null,
	key: mixedKey,
	isCorrect: isCorrectMixed,
	diagnose: (p, { answer }) => diagnoseMixed(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as MixedMistake),
	worked: workedMixed,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Observa y convierte.'
};

export { answerOfMixed };
