import type { Chart, ChartProblem, TableQuestion } from '$lib/math/charts';
import { answerOfChart, iconsOf } from '$lib/math/charts';
import { SURVEYS, type DataMistake, type DataTable } from '$lib/math/data';

/** Questions, hints and worked examples for pictograms and bar charts (E2). */

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const cat = (t: DataTable, row: number) => SURVEYS[t.survey].categories[t.rows[row].category];
const the = (t: DataTable, row: number) => `${cat(t, row).feminine ? 'las' : 'los'} ${cat(t, row).many}`;
const verb = (t: DataTable) => SURVEYS[t.survey].verb;
const count = (t: DataTable, row: number, n = t.rows[row].count) => `${n} ${n === 1 ? cat(t, row).one : cat(t, row).many}`;
const icons = (n: number) => (n === 1 ? '1 dibujo' : `${n} dibujos`);
/** "a, b y c". */
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`);
const evens = (upTo: number) => Array.from({ length: upTo / 2 }, (_, i) => 2 * (i + 1));

export function chartQuestion(p: Exclude<ChartProblem, { type: 'chart' }>): string {
	if (p.type === 'build-pictogram') return `¿Cuántos dibujos van en la fila de ${the(p.table, p.row)}?`;
	return `¿Hasta qué número sube la barra de ${the(p.table, p.row)}?`;
}

/** "En la fila de manzanas hay 3 dibujos enteros y medio dibujo. Cada dibujo vale 2 y el medio vale 1: 2, 4, 6 y 7." */
function readRow(t: DataTable, row: number, chart: Chart): string {
	const n = t.rows[row].count;
	const many = cat(t, row).many;
	if (chart.kind === 'bars') {
		if (chart.labels === 2 && n % 2 === 1)
			return `La barra de ${many} sube desde el 0 hasta la línea sin número que hay entre el ${n - 1} y el ${n + 1}: es el ${n}.`;
		return `La barra de ${many} sube desde el 0 hasta la línea del ${n}.`;
	}
	if (chart.scale === 1) return `En la fila de ${many} hay ${icons(n)}. Cada dibujo es 1.`;
	const { whole, half } = iconsOf(n, 2);
	if (whole === 0) return `En la fila de ${many} hay medio dibujo. El medio dibujo vale 1.`;
	const drawn = `${whole === 1 ? '1 dibujo entero' : `${whole} dibujos enteros`}${half ? ' y medio dibujo' : ''}`;
	const seq = evens(2 * whole);
	if (whole === 1 && !half) return `En la fila de ${many} hay ${drawn}. Cada dibujo vale 2.`;
	if (!half) return `En la fila de ${many} hay ${drawn}. Cada dibujo vale 2: ${list(seq.map(String))}.`;
	return `En la fila de ${many} hay ${drawn}. Cada dibujo vale 2 y el medio vale 1: ${list([...seq, n].map(String))}.`;
}

const readAll = (t: DataTable, rows = t.rows.map((_, i) => i)) => `Leemos el gráfico: ${list(rows.map((i) => count(t, i)))}.`;

function workedQuestion(chart: Chart, q: TableQuestion): string {
	const t = q.table;
	const v = cap(verb(t));
	switch (q.type) {
		case 'how-many':
			return `${readRow(t, q.row, chart)} ${v} ${count(t, q.row)}.`;
		case 'most':
		case 'least': {
			const cs = t.rows.map((r) => r.count);
			const i = cs.indexOf(q.type === 'most' ? Math.max(...cs) : Math.min(...cs));
			return `${readAll(t)} ${v} ${q.type === 'most' ? 'más' : 'menos'} ${cat(t, i).many}: ${cs[i]}.`;
		}
		case 'difference': {
			const [a, b] = [t.rows[q.a].count, t.rows[q.b].count];
			return `${readAll(t, [q.a, q.b])} ${a} − ${b} = ${a - b}. ${v} ${count(t, q.a, a - b)} más que ${cat(t, q.b).many}.`;
		}
		case 'total': {
			const s = SURVEYS[t.survey];
			const c = t.rows.reduce((x, r) => x + r.count, 0);
			return `${readAll(t)} Juntamos: ${t.rows.map((r) => r.count).join(' + ')} = ${c}. ${v} ${c} ${c === 1 ? s.one : s.many} en total.`;
		}
	}
}

export function workedChart(p: ChartProblem): string {
	if (p.type === 'chart') return workedQuestion(p.chart, p.question);
	const n = p.table.rows[p.row].count;
	if (p.type === 'build-bar') return `En la tabla hay ${count(p.table, p.row)}. La barra empieza en el 0 y sube hasta la línea del ${n}.`;
	const c = answerOfChart(p);
	if (p.scale === 1) return `En la tabla hay ${count(p.table, p.row)}. Cada dibujo es 1: ${c === 1 ? 'va' : 'van'} ${icons(c)}.`;
	return c === 1
		? `En la tabla hay ${count(p.table, p.row)}. Cada dibujo vale 2, así que va 1 dibujo.`
		: `En la tabla hay ${count(p.table, p.row)}. Cada dibujo vale 2: ${evens(n).join(', ')}. Van ${icons(c)}.`;
}

/** A hint for `mistake` that is true at every Support level: it only names what every level shows (the chart, its key, its axis, the tally table). */
export function hintChart(p: ChartProblem, mistake: DataMistake): string {
	if (p.type === 'build-pictogram') {
		const by2 = p.scale === 2;
		const row = `la fila de ${the(p.table, p.row)} en la tabla`;
		switch (mistake) {
			case 'data:one-icon-each':
				if (by2) return `Cada dibujo vale 2: no hace falta un dibujo por cada ${cat(p.table, p.row).one}. Pon un dibujo por cada 2.`;
				break;
			case 'data:wrong-row':
				return `Ese es el número de otra fila. Busca ${row}.`;
			case 'data:off-by-one':
				return by2
					? `Casi. Cuenta los palotes de ${row} de 2 en 2: un dibujo por cada 2.`
					: `Casi. Cuenta otra vez los palotes de ${row}: un dibujo por cada palote.`;
		}
		return by2 ? `Cuenta los palotes de ${row} de 2 en 2: pon un dibujo por cada 2.` : `Cuenta los palotes de ${row}: pon un dibujo por cada palote.`;
	}
	if (p.type === 'build-bar') {
		const row = `la fila de ${the(p.table, p.row)}`;
		if (mistake === 'data:wrong-row') return `Ese es el número de otra fila. Busca en la tabla ${row}.`;
		const base = `Cuenta los palotes de ${row} en la tabla. La barra empieza en el 0 y sube hasta la línea de ese número.`;
		return mistake === 'data:wrong-gridline' || mistake === 'data:off-by-one' ? `Casi. ${base}` : base;
	}
	const { chart, question: q } = p;
	const t = q.table;
	const bars = chart.kind === 'bars';
	const by2 = chart.kind === 'pictogram' && chart.scale === 2;
	const unit = bars ? 'barra' : 'fila';
	const units = bars ? 'barras' : 'filas';
	const fem = q.type === 'difference' && cat(t, q.a).feminine;
	const more = fem ? 'cuántas más' : 'cuántos más';
	const subtract = `lee las dos ${units} y resta: el número mayor menos el menor`;
	const read = bars
		? 'sigue la parte de arriba de la barra hasta los números de la izquierda'
		: by2
			? 'cuenta los dibujos de 2 en 2, y el medio dibujo vale 1'
			: 'cuenta sus dibujos: cada dibujo es 1';
	switch (mistake) {
		case 'data:counted-icons':
			if (by2) return 'Cada dibujo vale 2. Cuenta los dibujos enteros de 2 en 2, y cada medio dibujo vale 1.';
			break;
		case 'data:half-as-whole':
			if (by2) return 'El medio dibujo vale 1, no vale 2. Cuenta los dibujos enteros de 2 en 2 y al final añade el medio.';
			break;
		case 'data:missed-half':
			if (by2) return 'Te has dejado el medio dibujo: vale 1. Súmalo al final.';
			break;
		case 'data:wrong-gridline':
			if (bars)
				return chart.labels === 2
					? 'Mira bien dónde acaba la barra: sigue con el dedo la línea de arriba hasta los números. Si acaba en una línea sin número, es el número que hay entre los dos de al lado.'
					: 'Mira bien dónde acaba la barra: sigue con el dedo la línea de arriba de la barra hasta los números de la izquierda.';
			break;
		case 'data:wrong-row':
			if (q.type === 'how-many')
				return bars
					? `Ese número es el de otra barra. Busca la barra de ${the(t, q.row)}: su nombre está debajo.`
					: `Ese número es el de otra fila. Busca la fila de ${the(t, q.row)}.`;
			break;
		case 'data:more-less-swapped':
			if (q.type === 'most')
				return bars ? 'Esa es la barra más baja: es la que tiene menos. Busca la más alta.' : 'Esa es la fila que tiene menos. Busca la que tiene más.';
			if (q.type === 'least')
				return bars ? 'Esa es la barra más alta: es la que tiene más. Busca la más baja.' : 'Esa es la fila que tiene más. Busca la que tiene menos.';
			break;
		case 'data:total-not-difference':
			return `Ese es el número de las dos ${units} juntas. Para saber ${more}, ${subtract}.`;
		case 'data:one-row':
			return `Ese es el número de una sola ${unit}. Para saber ${more}, ${subtract}.`;
		case 'data:missed-row':
			return `Ese número no cuenta todas las ${units}. «En total» es juntar todas: lee cada ${unit} y súmalas, sin dejarte ninguna.`;
		case 'data:difference-not-total':
			return `«En total» es juntar, no comparar. Lee cada ${unit} y súmalas todas.`;
		case 'data:off-by-one':
			if (q.type === 'difference' || q.type === 'total') return `Casi. Lee otra vez cada ${unit} con cuidado y repasa la cuenta.`;
			if (!bars) return by2 ? 'Casi. Cuenta otra vez de 2 en 2, tocando cada dibujo una sola vez.' : 'Casi. Cuenta otra vez, tocando cada dibujo una sola vez.';
			break;
	}
	switch (q.type) {
		case 'how-many':
			return `Busca la ${unit} de ${the(t, q.row)} y ${read}.`;
		case 'most':
			return bars
				? 'Busca la barra más alta.'
				: by2
					? 'Busca la fila que tiene más: cuenta los dibujos de 2 en 2, y el medio dibujo vale 1.'
					: 'Busca la fila que tiene más dibujos.';
		case 'least':
			return bars
				? 'Busca la barra más baja.'
				: by2
					? 'Busca la fila que tiene menos: cuenta los dibujos de 2 en 2, y el medio dibujo vale 1.'
					: 'Busca la fila que tiene menos dibujos.';
		case 'difference':
			return `Para saber ${more}, ${subtract}.`;
		case 'total':
			return `«En total» es juntar. Lee cada ${unit} y súmalas todas.`;
	}
}

/** A chart drawn from its tally table one thing at a time, or (`byRow`, for long Refuerzos) one whole row at a time. */
export type ChartDemo = { type: 'chart'; chart: Chart; table: DataTable; byRow?: boolean };

export function refuerzoChart(p: ChartProblem): { kind: 'explore'; text: string; widget: ChartDemo } {
	const chart: Chart = p.type === 'chart' ? p.chart : p.type === 'build-pictogram' ? { kind: 'pictogram', scale: p.scale } : { kind: 'bars', labels: 1 };
	const table = p.type === 'chart' ? p.question.table : p.table;
	const text =
		chart.kind === 'bars'
			? 'Toca «Otro» y mira cómo sube cada barra desde el 0 hasta el número de su fila.'
			: chart.scale === 2
				? 'Toca «Otro» y mira cómo se llena cada fila: un dibujo entero por cada 2 y medio dibujo por 1.'
				: 'Toca «Otro» y mira cómo se llena cada fila: un dibujo por cada uno.';
	return { kind: 'explore', text, widget: { type: 'chart', chart, table, byRow: true } };
}
