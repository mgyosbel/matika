import type { Activity, Step } from '$lib/engine/types';
import {
	ADD_SAME_MISTAKES,
	addSameKey,
	addSameSpoken,
	answerOfAddSame,
	diagnoseAddSame,
	isCorrectAddSame,
	MINUS,
	type AddSameAnswer,
	type AddSameMistake,
	type AddSameProblem,
	type AddSameVisual
} from '$lib/math/fraction-add-same';
import { fractionWords } from '$lib/math/fractions';

export type AddSameDemo = {
	op: 'add' | 'sub';
	a: number;
	b: number;
	den: number;
	visual: AddSameVisual;
	caption?: string;
};

export type AddSameStep = Step<AddSameProblem, AddSameDemo>;

export function questionOf(p: AddSameProblem): string {
	if (p.story) return `${p.story.prompt} ${p.story.ask}`;
	return p.op === 'add' ? 'Calcula la suma de fracciones.' : 'Calcula la resta de fracciones.';
}

export function equationText(p: AddSameProblem): string {
	const op = p.op === 'add' ? '+' : MINUS;
	return `${p.a}/${p.den} ${op} ${p.b}/${p.den}`;
}

function hintFor(p: AddSameProblem, mistake: AddSameMistake): string {
	switch (mistake) {
		case 'fraction-add-same:added-denominators':
			return p.op === 'add'
				? '¡Ojo! No sumes los denominadores. Las partes son del mismo tamaño, así que el denominador se queda igual; suma solo los numeradores.'
				: '¡Ojo! No restes ni sumes los denominadores. Las partes son del mismo tamaño, así que el denominador se queda igual; resta solo los numeradores.';
		case 'fraction-add-same:wrong-op':
			return p.op === 'add'
				? 'Fíjate en el signo: es una suma (+). Junta las dos partes en lugar de quitarlas.'
				: `Fíjate en el signo: es una resta (${MINUS}). Quita la segunda parte de la primera.`;
		case 'fraction-add-same:off-by-one':
			return p.op === 'add'
				? 'El denominador está bien. Vuelve a contar con cuidado las dos partes pintadas.'
				: 'El denominador está bien. Vuelve a contar las partes que quedan sin tachar.';
		case 'fraction-add-same:unknown':
			return p.op === 'add'
				? 'Con el mismo denominador, suma los numeradores (arriba) y deja el mismo denominador (abajo).'
				: 'Con el mismo denominador, resta los numeradores (arriba) y deja el mismo denominador (abajo).';
	}
}

export function workedAddSame(p: AddSameProblem): string {
	const ans = answerOfAddSame(p);
	const opWord = p.op === 'add' ? 'sumamos' : 'restamos';
	const opVerb = p.op === 'add' ? 'más' : 'menos';
	return `Como el denominador es igual (${p.den}), lo dejamos igual y ${opWord} los numeradores: ${p.a} ${opVerb} ${p.b} = ${ans.num}. El resultado es ${fractionWords(ans.num, ans.den)}.`;
}

function refuerzoFor(p: AddSameProblem): AddSameStep {
	return {
		kind: 'explore',
		text:
			p.op === 'add'
				? `Mira las ${p.den} partes iguales: juntamos ${p.a} y ${p.b}. El tamaño de cada parte (denominador ${p.den}) no cambia.`
				: `Mira las ${p.den} partes iguales: empezamos con ${p.a} y tachamos ${p.b}. El tamaño de cada parte (denominador ${p.den}) no cambia.`,
		widget: {
			op: p.op,
			a: p.a,
			b: p.b,
			den: p.den,
			visual: p.visual,
			caption: `Mismo denominador: ${p.den}`
		}
	};
}

export const fractionAddSame: Activity<AddSameProblem, AddSameDemo, null, AddSameAnswer> = {
	id: 'fraction-add-same',
	mistakes: ADD_SAME_MISTAKES,
	initialWork: () => null,
	key: addSameKey,
	isCorrect: isCorrectAddSame,
	diagnose: (p, { answer }) => diagnoseAddSame(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as AddSameMistake),
	worked: workedAddSame,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Observa y calcula.'
};

export { addSameSpoken, answerOfAddSame };
