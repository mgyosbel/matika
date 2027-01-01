import { answerOf, carries, COLUMN_MISTAKES, diagnoseColumn, tensOf, unitsOf, type ColumnMistake, type ColumnOp, type ColumnProblem } from '$lib/math/column';
import { opSign } from '$lib/math/format';
import { placeCount, placesText } from '$lib/math/place-value';
import type { Activity, Step } from '$lib/engine/types';

/**
 * Demo Widgets: a and b as blocks, joined (or b taken away) units first, then tens; and the sum worked in
 * columns, units first.
 */
export type ColumnDemo = { type: 'blocks'; op: ColumnOp; a: number; b: number } | { type: 'column'; op: ColumnOp; a: number; b: number; carryRow?: true };

export type ColumnStep = Step<ColumnProblem, ColumnDemo>;

const join = (op: ColumnOp) => (op === '+' ? 'Suma' : 'Resta');

/** S5: the tens of a carry sum, with the carried 1 (47 + 8 → «4 + 1», 25 + 38 → «2 + 3 + 1»). */
const carriedTens = (a: number, b: number) => (b < 10 ? `${tensOf(a)} + 1` : `${tensOf(a)} + ${tensOf(b)} + 1`);

/** S5: hints for a sum whose units carry 1 ten. */
function carryHint(p: ColumnProblem, mistake: ColumnMistake): string {
	const { a, b } = p;
	const [at, au, bt, bu] = [tensOf(a), unitsOf(a), tensOf(b), unitsOf(b)];
	const tens = carriedTens(a, b);
	const over = `${au} + ${bu} es más de 9`;
	switch (mistake) {
		case 'column:forgot-carry':
			return `Casi. ${over}: te llevas 1 decena. Súmala a las decenas: ${tens}.`;
		case 'column:units-two-digits':
			return `En las unidades solo cabe una cifra. ${over}: escribe solo las unidades y suma la decena nueva a las decenas.`;
		case 'column:carry-wrong-column':
			return `La decena que te llevas se suma a las decenas, no a las unidades ni delante del número. Suma las decenas: ${tens}.`;
		case 'column:off-by-ten':
			// c − 10 is caught as forgot-carry, so off-by-ten here always has one ten too many.
			return `Casi, pero te sobra una decena. La decena que te llevas se cuenta una sola vez. Suma las decenas: ${tens}.`;
		case 'column:misaligned':
		case 'column:mixed-places':
		case 'column:wrong-op':
			return hintFor(p, mistake);
	}
	if (p.type === 'split') return `Separa en decenas y unidades: ${at * 10} + ${bt * 10} y ${au} + ${bu}. Luego junta los dos resultados.`;
	const start = p.type === 'story' ? `Piensa si se junta o se quita: es ${a} + ${b}. ` : '';
	return `${start}Empieza por las unidades: ${au} + ${bu}. Es más de 9, así que haces 1 decena nueva y te la llevas. Luego las decenas: ${tens}.`;
}

/** Hints never refer to a picture or the column sheet, so they hold at every support level. */
function hintFor(p: ColumnProblem, mistake: ColumnMistake): string {
	const { op, a, b } = p;
	const s = opSign(op);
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
			if (op === '-') return 'En cada columna se quita el número de abajo al de arriba, nunca al revés. Empieza por las unidades.';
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
	if (bu === 0) return `${op === '+' ? 'Sumamos' : 'Quitamos'} decenas enteras: solo cambian las decenas, ${at} ${s} ${bt}. Las unidades se quedan igual.`;
	return `${b < 10 ? '' : `${join(op)} por columnas. `}Empieza por las unidades: ${au} ${s} ${bu}. ${tensStep}`;
}

/** S5: a sum whose units carry 1 ten. */
function workedCarry(p: ColumnProblem): string {
	const { a, b } = p;
	const c = answerOf(p);
	const [at, au, bt, bu] = [tensOf(a), unitsOf(a), tensOf(b), unitsOf(b)];
	const head = `${a} + ${b}. `;
	if (p.type === 'split')
		return (
			head +
			`Separamos en decenas y unidades: ${at * 10} + ${bt * 10} = ${(at + bt) * 10} y ${au} + ${bu} = ${au + bu}. Juntamos ${(at + bt) * 10} y ${au + bu}. ¡Son ${c}!`
		);
	const ru = unitsOf(c);
	const ten = ru === 0 ? 'es 1 decena justa' : `son 1 decena y ${placeCount(ru, 0)}`;
	const tens = carriedTens(a, b);
	return (
		head +
		`En las unidades, ${au} + ${bu} = ${au + bu}: ${ten}. Escribimos el ${ru} y nos llevamos 1 a las decenas. En las decenas, ${tens} = ${tensOf(c)}. ¡Son ${c}!`
	);
}

export function workedColumn(p: ColumnProblem): string {
	if (carries(p.op, p.a, p.b)) return workedCarry(p);
	const { op, a, b } = p;
	const s = opSign(op);
	const c = answerOf(p);
	const [at, au, bt, bu] = [tensOf(a), unitsOf(a), tensOf(b), unitsOf(b)];
	const [rt, ru] = [tensOf(c), unitsOf(c)];
	const head = `${a} ${s} ${b}. `;
	if (p.type === 'split') {
		const tail = rt === 0 ? `No quedan decenas, solo ${ru}.` : `Juntamos ${rt * 10} y ${ru}.`;
		return head + `Separamos en decenas y unidades: ${at * 10} ${s} ${bt * 10} = ${rt * 10} y ${au} ${s} ${bu} = ${ru}. ${tail} ¡Son ${c}!`;
	}
	if (b % 10 === 0)
		return head + `Solo cambian las decenas: ${at} ${s} ${bt} = ${rt}. Las unidades se quedan igual. Ahora hay ${placesText([ru, rt])}. ¡Son ${c}!`;
	const units = `En las unidades, ${au} ${s} ${bu} = ${ru}.`;
	const tens =
		b < 10
			? `En las decenas no hay nada que ${op === '+' ? 'sumar' : 'quitar'}: se queda${at === 1 ? '' : 'n'} ${placeCount(at, 1)}.`
			: `En las decenas, ${at} ${s} ${bt} = ${rt}.`;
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
	hint: (p, mistake) => (carries(p.op, p.a, p.b) ? carryHint : hintFor)(p, mistake as ColumnMistake),
	worked: workedColumn,
	demoNeedsDone: (w) => w.type === 'blocks',
	refuerzo: ({ op, a, b }) => ({
		kind: 'explore',
		text: carries(op, a, b)
			? `Vamos a verlo con bloques: juntamos ${a} y ${b}. Primero las unidades: con 10 unidades hacemos 1 decena nueva. Luego las decenas.`
			: op === '+'
				? `Vamos a verlo con bloques: juntamos ${a} y ${b}. Primero las unidades, luego las decenas.`
				: `Vamos a verlo con bloques: tenemos ${a} y quitamos ${b}. Primero las unidades, luego las decenas.`,
		widget: { type: 'blocks', op, a, b }
	}),
	checkInText: 'Piensa y responde.'
};
