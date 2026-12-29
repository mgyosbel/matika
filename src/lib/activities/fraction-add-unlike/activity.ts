import type { Activity, Step } from '$lib/engine/types';
import {
	ADD_UNLIKE_MISTAKES,
	addUnlikeKey,
	addUnlikeSpoken,
	answerOfAddUnlike,
	commonDenominatorParts,
	diagnoseAddUnlike,
	isCorrectAddUnlike,
	MINUS,
	type AddUnlikeAnswer,
	type AddUnlikeMistake,
	type AddUnlikeProblem
} from '$lib/math/fraction-add-unlike';
import { fractionWords } from '$lib/math/fractions';

export type AddUnlikeDemo = {
	op: 'add' | 'sub';
	a: number;
	denA: number;
	b: number;
	denB: number;
	caption?: string;
};

export type AddUnlikeStep = Step<AddUnlikeProblem, AddUnlikeDemo>;

export function questionOf(p: AddUnlikeProblem): string {
	if (p.story) return `${p.story.prompt} ${p.story.ask}`;
	const verb = p.op === 'add' ? 'Calcula la suma' : 'Calcula la resta';
	return p.simplifyResult ? `${verb} y simplifica si puedes.` : `${verb} de fracciones.`;
}

export function equationText(p: AddUnlikeProblem): string {
	const op = p.op === 'add' ? '+' : MINUS;
	return `${p.a}/${p.denA} ${op} ${p.b}/${p.denB}`;
}

function hintFor(p: AddUnlikeProblem, mistake: AddUnlikeMistake): string {
	const { commonDen, numA, numB } = commonDenominatorParts(p);
	switch (mistake) {
		case 'fraction-add-unlike:added-denominators':
			return p.op === 'add'
				? `¡Ojo! No sumes los denominadores. Primero busca un denominador común (${commonDen}): ${p.a}/${p.denA} = ${numA}/${commonDen} y ${p.b}/${p.denB} = ${numB}/${commonDen}.`
				: `¡Ojo! No restes ni sumes los denominadores. Primero busca un denominador común (${commonDen}): ${p.a}/${p.denA} = ${numA}/${commonDen} y ${p.b}/${p.denB} = ${numB}/${commonDen}.`;
		case 'fraction-add-unlike:kept-larger-den':
			return `Al cambiar el denominador a ${commonDen}, también hay que multiplicar el numerador: ${p.a}/${p.denA} = ${numA}/${commonDen} y ${p.b}/${p.denB} = ${numB}/${commonDen}.`;
		case 'fraction-add-unlike:not-simplified': {
			const ans = answerOfAddUnlike(p);
			return `¡El valor es correcto! Ahora simplifica la fracción hasta que sea irreducible: ${ans.num}/${ans.den}.`;
		}
		case 'fraction-add-unlike:wrong-op':
			return p.op === 'add'
				? 'Fíjate en el signo: es una suma (+). Junta las dos fracciones.'
				: `Fíjate en el signo: es una resta (${MINUS}). Quita la segunda fracción de la primera.`;
		case 'fraction-add-unlike:unknown':
			return `Busca un denominador común (${commonDen}), convierte las dos fracciones y luego ${p.op === 'add' ? 'suma' : 'resta'} los numeradores.`;
	}
}

export function workedAddUnlike(p: AddUnlikeProblem): string {
	const { commonDen, numA, numB, rawNum } = commonDenominatorParts(p);
	const ans = answerOfAddUnlike(p);
	const opVerb = p.op === 'add' ? 'más' : 'menos';
	const simplifiedNote = ans.num !== rawNum || ans.den !== commonDen ? ` Simplificando queda ${fractionWords(ans.num, ans.den)}.` : '';
	return `El denominador común de ${p.denA} y ${p.denB} es ${commonDen}: ${p.a}/${p.denA} = ${numA}/${commonDen} y ${p.b}/${p.denB} = ${numB}/${commonDen}. Ahora ${numA} ${opVerb} ${numB} = ${rawNum}, así que son ${fractionWords(rawNum, commonDen)}.${simplifiedNote}`;
}

function refuerzoFor(p: AddUnlikeProblem): AddUnlikeStep {
	const { commonDen } = commonDenominatorParts(p);
	return {
		kind: 'explore',
		text: `Mira las barras: si partimos ambas en ${commonDen} trozos iguales, todas las partes tienen el mismo tamaño y ya podemos ${p.op === 'add' ? 'sumar' : 'restar'} los numeradores.`,
		widget: {
			op: p.op,
			a: p.a,
			denA: p.denA,
			b: p.b,
			denB: p.denB,
			caption: `Denominador común: ${commonDen}`
		}
	};
}

export const fractionAddUnlike: Activity<AddUnlikeProblem, AddUnlikeDemo, null, AddUnlikeAnswer> = {
	id: 'fraction-add-unlike',
	mistakes: ADD_UNLIKE_MISTAKES,
	initialWork: () => null,
	key: addUnlikeKey,
	isCorrect: isCorrectAddUnlike,
	diagnose: (p, { answer }) => diagnoseAddUnlike(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as AddUnlikeMistake),
	worked: workedAddUnlike,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Observa, busca el denominador común y calcula.'
};

export { addUnlikeSpoken, answerOfAddUnlike };
