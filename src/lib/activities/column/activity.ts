import { answerOf, COLUMN_MISTAKES, diagnoseColumn, tensOf, unitsOf, type ColumnMistake, type ColumnOp, type ColumnProblem } from '$lib/math/column';
import { placeCount } from '$lib/math/place-value';
import { placesText } from '../place-value/activity';
import type { Activity, Step } from '$lib/engine/types';

/**
 * Demo Widgets: a and b as blocks, joined (or b taken away) units first, then tens; and the sum worked in
 * columns, units first.
 */
export type ColumnDemo = { type: 'blocks'; op: ColumnOp; a: number; b: number } | { type: 'column'; op: ColumnOp; a: number; b: number };

export type ColumnStep = Step<ColumnProblem, ColumnDemo>;

/** The sign as written: a real minus sign. */
export const sign = (op: ColumnOp) => (op === '+' ? '+' : '−');

const join = (op: ColumnOp) => (op === '+' ? 'Suma' : 'Resta');

/** Hints never refer to a picture or the column sheet, so they hold at every support level. */
function hintFor(p: ColumnProblem, mistake: ColumnMistake): string {
	const { op, a, b } = p;
	const s = sign(op);
	const [at, au, bt, bu] = [tensOf(a), unitsOf(a), tensOf(b), unitsOf(b)];
	const tensStep = b < 10 ? 'Las decenas se quedan igual.' : `Luego las decenas: ${at} ${s} ${bt}.`;
	switch (mistake) {
		case 'column:misaligned':
			if (b < 10)
				return `Cuidado con las columnas: el ${b} ${b === 1 ? 'es' : 'son'} ${placeCount(b, 0)}, así que va debajo de las unidades del ${a}, no debajo de las decenas.`;
			if (bu === 0)
				return `El ${b} ${bt === 1 ? 'es' : 'son'} ${placeCount(bt, 1)} y ninguna unidad. ${op === '+' ? 'Súma' : 'Quíta'}${bt === 1 ? 'la' : 'las'} ${op === '+' ? 'a' : 'de'} las decenas del ${a}: las unidades no cambian.`;
			return 'Cuidado con las columnas: unidades debajo de unidades y decenas debajo de decenas.';
		case 'column:mixed-places':
			return op === '+'
				? 'No mezcles las columnas: suma unidades con unidades y decenas con decenas.'
				: 'No mezcles las columnas: resta unidades de unidades y decenas de decenas.';
		case 'column:smaller-from-larger':
			if (op === '-')
				return 'En cada columna se quita el número de abajo al de arriba, nunca al revés. Empieza por las unidades.';
			break;
		case 'column:off-by-ten':
			if (b < 10) return `Casi. Revisa las decenas: el ${b} no tiene decenas, así que las decenas del ${a} no cambian.`;
			return `Casi. Revisa las decenas: ${at} ${s} ${bt}.`;
		case 'column:wrong-op':
			return op === '+'
				? 'El signo + significa juntar: el resultado es más grande que los dos números.'
				: `El signo − significa quitar: el resultado es más pequeño que ${a}.`;
	}
	if (p.type === 'story') return `Piensa si se junta o se quita: es ${a} ${s} ${b}. Empieza por las unidades: ${au} ${s} ${bu}. ${tensStep}`;
	if (bu === 0)
		return `${op === '+' ? 'Sumamos' : 'Quitamos'} decenas enteras: solo cambian las decenas, ${at} ${s} ${bt}. Las unidades se quedan igual.`;
	return `${b < 10 ? '' : `${join(op)} por columnas. `}Empieza por las unidades: ${au} ${s} ${bu}. ${tensStep}`;
}

export function workedColumn(p: ColumnProblem): string {
	const { op, a, b } = p;
	const s = sign(op);
	const c = answerOf(p);
	const [at, au, bt, bu] = [tensOf(a), unitsOf(a), tensOf(b), unitsOf(b)];
	const [rt, ru] = [tensOf(c), unitsOf(c)];
	const head = `${a} ${s} ${b}. `;
	if (p.type === 'split')
		return head + `Separamos en decenas y unidades: ${at * 10} ${s} ${bt * 10} = ${rt * 10} y ${au} ${s} ${bu} = ${ru}. Juntamos ${rt * 10} y ${ru}. ¡Son ${c}!`;
	if (b % 10 === 0)
		return head + `Solo cambian las decenas: ${at} ${s} ${bt} = ${rt}. Las unidades se quedan igual. Ahora hay ${placesText([ru, rt])}. ¡Son ${c}!`;
	const units = `En las unidades, ${au} ${s} ${bu} = ${ru}.`;
	const tens = b < 10 ? `En las decenas no hay nada que ${op === '+' ? 'sumar' : 'quitar'}: se queda${at === 1 ? '' : 'n'} ${placeCount(at, 1)}.` : `En las decenas, ${at} ${s} ${bt} = ${rt}.`;
	return head + `${units} ${tens} ¡Son ${c}!`;
}

/** Two-digit addition and subtraction without Regrouping (S4). No written work: the answer digits are the work. */
export const column: Activity<ColumnProblem, ColumnDemo, null> = {
	id: 'column',
	mistakes: COLUMN_MISTAKES,
	initialWork: () => null,
	key: (p) => `${p.type}:${p.a}${p.op}${p.b}${p.type === 'story' ? `:${p.story}` : ''}`,
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseColumn(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as ColumnMistake),
	worked: workedColumn,
	demoNeedsDone: (w) => w.type === 'blocks',
	refuerzo: ({ op, a, b }) => ({
		kind: 'explore',
		text:
			op === '+'
				? `Vamos a verlo con bloques: juntamos ${a} y ${b}. Primero las unidades, luego las decenas.`
				: `Vamos a verlo con bloques: tenemos ${a} y quitamos ${b}. Primero las unidades, luego las decenas.`,
		widget: { type: 'blocks', op, a, b }
	}),
	checkInText: 'Piensa y responde.'
};
