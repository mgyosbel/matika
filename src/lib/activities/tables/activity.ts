import type { Activity, Step, Support } from '$lib/engine/types';
import { groupsOf, groupsWord, ITEMS } from '$lib/math/groups';
import {
	answerOf,
	diagnoseTables,
	isCorrectTables,
	tableCount,
	TABLES_MISTAKES,
	type Table,
	type TablesMistake,
	type TablesProblem
} from '$lib/math/tables';

/** Rows of dots, one row per group, with the running count at the end of each row when `counts`. */
export type TablesPicture = { rows: number; cols: number; counts: boolean };

/** Demo Widget: an optional picture with an optional line under it. */
export type TablesDemo = { picture?: TablesPicture; caption?: string };

export type TablesStep = Step<TablesProblem, TablesDemo>;

const veces = (n: number) => `${n} ${n === 1 ? 'vez' : 'veces'}`;

/** How the product is written in the question: n × t, or t × n when it is asked turned. */
export function shown(p: TablesProblem): string {
	if (p.type === 'pattern') return '';
	return p.type === 'product' && p.ask === 'turned' ? `${p.t} × ${p.n}` : `${p.n} × ${p.t}`;
}

/** The picture a problem shows: only products asked with groups to skip count. */
export function pictureOf(p: TablesProblem): TablesPicture | null {
	return p.type === 'product' && p.ask === 'skip' ? { rows: p.n, cols: p.t, counts: false } : null;
}

/** The guided caption under a skip counting picture. */
export function guideCaption(p: TablesProblem): string {
	return p.type === 'product' && p.ask === 'skip' ? `${groupsWord(p.n, p.t)}: cuenta de ${p.t} en ${p.t}.` : '';
}

const ENDINGS: Record<Table, string> = {
	2: 'son pares: acaban en 0, 2, 4, 6 u 8',
	5: 'acaban en 0 o en 5',
	10: 'acaban en 0'
};

function wordText(n: number, t: number, item: TablesProblem & { type: 'product' }): string {
	const it = ITEMS[item.item];
	return `Hay ${groupsOf(n, t, item.item)}. ¿${it.fem ? 'Cuántas' : 'Cuántos'} ${it.many} hay?`;
}

/** What the Learner is asked, shown in the Widget. */
export function questionOf(p: TablesProblem): string {
	switch (p.type) {
		case 'product':
			if (p.ask === 'word') return wordText(p.n, p.t, p);
			if (p.ask === 'table') return `Escribe la tabla del ${p.t}, de 1 × ${p.t} a 10 × ${p.t}. ¿Cuánto es ${shown(p)}?`;
			return `¿Cuánto es ${shown(p)}?`;
		case 'missing':
			return `¿Qué número falta? ? × ${p.t} = ${p.n * p.t}`;
		case 'pattern':
			return `¿Qué número está en la tabla del ${p.t}?`;
		case 'turn':
			return `¿Qué operación da lo mismo que ${p.n} × ${p.t}?`;
	}
}

/** What goes before the answer box. */
export function entryText(p: TablesProblem): string {
	if (p.type === 'missing') return '? =';
	if (p.type !== 'product') return '';
	return p.ask === 'word' ? 'En total:' : `${shown(p)} =`;
}

/** The line shown with the answer once it is checked. */
export function verdictOf(p: TablesProblem): string {
	if (p.type === 'pattern') {
		const k = p.options[answerOf(p)];
		return `${k / p.t} × ${p.t} = ${k}`;
	}
	const P = p.n * p.t;
	if (p.type === 'turn') return `${p.n} × ${p.t} = ${p.t} × ${p.n} = ${P}`;
	if (p.type === 'missing') return `${p.n} × ${p.t} = ${P}`;
	return `${shown(p)} = ${P}`;
}

/** «6 × 5 son 6 grupos de 5», or for a turned product «5 × 6 da lo mismo que 6 × 5: 6 grupos de 5». */
function lead(p: TablesProblem & { type: 'product' }): string {
	const g = groupsWord(p.n, p.t);
	return p.ask === 'turned' ? `${p.t} × ${p.n} da lo mismo que ${p.n} × ${p.t}: ${g}` : `${p.n} × ${p.t} son ${g}`;
}

function hintFor(p: TablesProblem, mistake: TablesMistake, support: Support): string {
	if (p.type === 'pattern') return `Los números de la tabla del ${p.t} ${ENDINGS[p.t]}, y llegan hasta ${10 * p.t}.`;
	const { n, t } = p;
	const P = n * t;
	if (p.type === 'turn') {
		if (mistake === 'tables:added') return `Con + solo juntas ${n} y ${t}. Busca una multiplicación.`;
		return `Si giras ${n} × ${t}, los números son los mismos, ${n} y ${t}, en otro orden.`;
	}
	if (p.type === 'missing') {
		const count = `Cuenta de ${t} en ${t} hasta llegar a ${P}, y mira cuántas veces has contado.`;
		if (mistake === 'tables:missing-copied') return `El número que falta no es ${t} ni ${P}: dice cuántas veces está el ${t}. ${count}`;
		if (mistake === 'tables:missing-off') return `Casi. ${count}`;
		return count;
	}
	const count = `Cuenta de ${t} en ${t}, una vez por cada grupo.`;
	switch (mistake) {
		case 'tables:added':
			return `No sumes ${n} y ${t}. ${lead(p)}. ${count}`;
		case 'tables:row-off':
			return support === 'guided' && n >= 3
				? `Casi. ${lead(p)}. Cuenta de ${t} en ${t}: ${t}, ${2 * t}… hasta contar ${n} grupos.`
				: `Casi. ${lead(p)}. ${count}`;
		case 'tables:other-table':
			return `Esa es de otra tabla. Usa la tabla del ${t}: ${lead(p)}.`;
		default:
			return `${lead(p)}. ${count}`;
	}
}

export function workedTables(p: TablesProblem): string {
	if (p.type === 'pattern') {
		const k = p.options[answerOf(p)];
		return `La tabla del ${p.t}: ${tableCount(p.t)}. Sus números ${ENDINGS[p.t]}. ${k} está en la tabla: ${k / p.t} × ${p.t} = ${k}.`;
	}
	const { n, t } = p;
	const P = n * t;
	const count = `Contamos de ${t} en ${t}: ${tableCount(t, n)}.`;
	if (p.type === 'turn') return `Si giramos ${n} grupos de ${t}, son los mismos: ${n} × ${t} = ${P} y ${t} × ${n} = ${P}.`;
	if (p.type === 'missing') return `${count} Hemos contado ${veces(n)} el ${t}: ${n} × ${t} = ${P}.`;
	if (p.ask === 'word') {
		const it = ITEMS[p.item];
		return `Hay ${groupsOf(n, t, p.item)}. ${count} ${n} × ${t} = ${P}: hay ${P} ${P === 1 ? it.one : it.many}.`;
	}
	return `${lead(p)}. ${count} ${shown(p)} = ${P}.`;
}

function refuerzoFor(p: TablesProblem): TablesStep {
	if (p.type === 'pattern')
		return {
			kind: 'explore',
			text: `Di la tabla del ${p.t} contando de ${p.t} en ${p.t}. Mira cómo acaban: ${ENDINGS[p.t]}.`,
			widget: { caption: tableCount(p.t) }
		};
	const { n, t } = p;
	const picture = { rows: n, cols: t, counts: true };
	if (p.type === 'turn')
		return {
			kind: 'explore',
			text: `Aquí hay ${groupsWord(n, t)}: ${n} × ${t} = ${n * t}. Si giras el dibujo, ves ${groupsWord(t, n)}: ${t} × ${n} = ${n * t}. Son los mismos puntos.`,
			widget: { picture, caption: `${n} × ${t} = ${t} × ${n}` }
		};
	return {
		kind: 'explore',
		text: `Aquí hay ${groupsWord(n, t)}. Señala cada grupo y cuenta de ${t} en ${t}: ${tableCount(t, n)}. ${n} × ${t} = ${n * t}.`,
		widget: { picture, caption: tableCount(t, n) }
	};
}

/** Tablas del 2, 5 y 10 (X2): building each table from equal groups, its patterns, the order, the missing factor and word problems. */
export const tables: Activity<TablesProblem, TablesDemo, null> = {
	id: 'tables',
	mistakes: TABLES_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: (p, answer) => isCorrectTables(p, answer),
	diagnose: (p, { answer }) => diagnoseTables(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as TablesMistake, support),
	worked: workedTables,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Cuenta de tantos en tantos.'
};


