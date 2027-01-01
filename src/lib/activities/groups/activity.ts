import type { Activity, Step, Support } from '$lib/engine/types';
import {
	all,
	answerOf,
	article,
	countText,
	diagnoseGroups,
	EQUAL,
	groupsOf,
	groupsWord,
	GROUPS_MISTAKES,
	ITEMS,
	noPicture,
	sameNumber,
	skipCount,
	sumText,
	type GroupsItem,
	type GroupsMistake,
	type GroupsProblem
} from '$lib/math/groups';

/** What a groups picture shows: groups in plates, boxes or loops, or an array of rows. */
export type GroupsPicture = { kind: 'groups'; sizes: number[]; item: GroupsItem } | { kind: 'array'; rows: number; cols: number; item: GroupsItem };

/** Demo Widget: a picture with an optional line written under it. */
export type GroupsDemo = { picture: GroupsPicture; caption?: string };

export type GroupsStep = Step<GroupsProblem, GroupsDemo>;

const cuantos = (item: GroupsItem) => (ITEMS[item].fem ? 'Cuántas' : 'Cuántos');

/** Totals asked before × is taught are shown as sums; the rest as products. */
const asSum = (p: GroupsProblem) => p.type === 'total' && (p.ask === 'count' || p.ask === 'sum');

/** The picture a problem shows, or null when it has none (word problems and drawing in the notebook). */
export function pictureOf(p: GroupsProblem): GroupsPicture | null {
	return p.type === 'total' && noPicture(p.ask) ? null : refuerzoPicture(p);
}

/** The picture of a problem in Refuerzo: word problems and drawings get theirs too. */
export function refuerzoPicture(p: GroupsProblem): GroupsPicture {
	if (p.type === 'equal') return { kind: 'groups', sizes: p.sizes, item: p.item };
	if (ITEMS[p.item].container.shape === 'row') return { kind: 'array', rows: p.groups, cols: p.size, item: p.item };
	return { kind: 'groups', sizes: Array.from({ length: p.groups }, () => p.size), item: p.item };
}

/** The guided caption under a total's picture: «4 grupos de 3» (or «4 filas de 3») and how to count. */
export function guideCaption(p: GroupsProblem): string {
	if (p.type !== 'total' || noPicture(p.ask)) return '';
	const c = ITEMS[p.item].container;
	const head = c.shape === 'row' ? `${p.groups} ${c.many} de ${p.size}` : groupsWord(p.groups, p.size);
	return `${head}: cuenta de ${p.size} en ${p.size}.`;
}

function wordText(g: number, s: number, item: GroupsItem): string {
	switch (item) {
		case 'galleta':
			return `En la merienda hay ${g} platos con ${s} galletas en cada plato. ¿Cuántas galletas hay?`;
		case 'huevo':
			return `Lucía guarda en la nevera ${g} cajas con ${s} huevos en cada caja. ¿Cuántos huevos guarda?`;
		case 'lapiz':
			return `En clase hay ${g} estuches con ${s} lápices en cada estuche. ¿Cuántos lápices hay?`;
		case 'manzana':
			return `En el huerto del abuelo llenan ${g} cestas con ${s} manzanas en cada cesta. ¿Cuántas manzanas hay?`;
		case 'silla':
			return `En el salón de actos hay ${g} filas con ${s} sillas en cada fila. ¿Cuántas sillas hay?`;
		case 'circulo':
			return `Dibuja ${groupsWord(g, s)} círculos. ¿Cuántos círculos has dibujado?`;
	}
}

/** What the Learner is asked, shown in the Widget. */
export function questionOf(p: GroupsProblem): string {
	const items = ITEMS[p.item];
	switch (p.type) {
		case 'equal':
			return `¿Hay ${sameNumber(p.item)}?`;
		case 'expression':
			return `¿Qué operación cuenta ${article(items)} ${items.many}?`;
		case 'total':
			if (p.ask === 'word' || p.ask === 'draw') return wordText(p.groups, p.size, p.item);
			if (p.ask === 'times') return `¿Cuánto es ${p.groups} × ${p.size}?`;
			if (p.ask === 'sum') return `¿Cuánto es ${sumText(p.groups, p.size)}?`;
			return `¿${cuantos(p.item)} ${items.many} hay?`;
	}
}

/** What goes before the answer box. */
export function entryText(p: GroupsProblem): string {
	if (p.type !== 'total') return '';
	return p.ask === 'times' ? `${p.groups} × ${p.size} =` : 'En total:';
}

/** The line shown with the answer once it is checked. */
export function verdictOf(p: GroupsProblem): string {
	if (p.type === 'equal') return answerOf(p) === EQUAL ? 'Son grupos iguales.' : 'No son grupos iguales.';
	const n = p.groups * p.size;
	return asSum(p) ? `${sumText(p.groups, p.size)} = ${n}` : `${p.groups} × ${p.size} = ${n}`;
}

function hintFor(p: GroupsProblem, mistake: GroupsMistake, support: Support): string {
	const items = ITEMS[p.item];
	const c = items.container;
	if (p.type === 'equal') return `Cuenta ${article(items)} ${items.many} de cada ${c.one}. Son grupos iguales solo si hay ${sameNumber(p.item)}.`;
	const { groups: g, size: s } = p;
	if (p.type === 'expression') {
		if (mistake === 'groups:added') return `Con + solo juntas ${g} y ${s}. Busca la operación de ${g} veces ${s}.`;
		if (mistake === 'groups:size-off') return `Cuenta ${article(items)} ${items.many} de ${c.fem ? 'una' : 'un'} ${c.one}: ese es el segundo número.`;
		return `Cuenta ${article(c)} ${c.many}: ese es el primer número.`;
	}
	const hay = `Hay ${groupsOf(g, s, p.item)}.`;
	switch (mistake) {
		case 'groups:added':
			return `No sumes ${g} y ${s}. ${hay} Suma ${s} ${g} veces.`;
		case 'groups:counted-groups':
			return `${g} es el número de ${c.many}. Cuenta ${article(items)} ${items.many}: hay ${countText(s, p.item)} en cada ${c.one}.`;
		case 'groups:counted-one-group':
			return `${s} es lo que hay en ${c.fem ? 'una' : 'un'} ${c.one}. Cuenta ${article(items)} ${items.many} de ${all(c)} ${article(c)} ${c.many}.`;
		case 'groups:group-off':
			return `Hay ${g} ${c.many}, ni más ni menos. Cuenta de ${s} en ${s}, una vez por cada ${c.one}.`;
		case 'groups:miscount':
			return support === 'guided' ? `Casi. Cuenta de ${s} en ${s}: ${s}, ${2 * s}… hasta contar ${g} ${c.many}.` : `Casi. Vuelve a contar de ${s} en ${s}.`;
		default:
			return `${hay} Cuenta de ${s} en ${s}.`;
	}
}

export function workedGroups(p: GroupsProblem): string {
	const items = ITEMS[p.item];
	const c = items.container;
	if (p.type === 'equal') {
		if (answerOf(p) === EQUAL) return `Hay ${countText(p.sizes[0], p.item)} en cada ${c.one}: son grupos iguales.`;
		const counts = p.sizes.map((n) => countText(n, p.item));
		const list = counts.slice(0, -1).join(', ') + ' y ' + counts[counts.length - 1];
		return `Contamos cada ${c.one}: ${list}. No hay ${sameNumber(p.item)}: no son grupos iguales.`;
	}
	const { groups: g, size: s } = p;
	const n = g * s;
	const count = `Hay ${groupsOf(g, s, p.item)}. Contamos de ${s} en ${s}: ${skipCount(g, s)}.`;
	if (p.type === 'expression') return `${count} Son ${g} veces ${s}: ${g} × ${s} = ${n}.`;
	if (asSum(p)) return `${count} ${sumText(g, s)} = ${n}: hay ${countText(n, p.item)}.`;
	return `${count} ${g} × ${s} = ${n}: hay ${countText(n, p.item)}.`;
}

function refuerzoFor(p: GroupsProblem): GroupsStep {
	const picture = refuerzoPicture(p);
	if (p.type === 'equal')
		return {
			kind: 'explore',
			text: `Cuenta ${article(ITEMS[p.item])} ${ITEMS[p.item].many} de cada ${ITEMS[p.item].container.one}. ${workedGroups(p)}`,
			widget: { picture }
		};
	const { groups: g, size: s } = p;
	const c = ITEMS[p.item].container;
	return {
		kind: 'explore',
		text: `Hay ${groupsOf(g, s, p.item)}. Señala cada ${c.one} y cuenta de ${s} en ${s}: ${skipCount(g, s)}. Hay ${countText(g * s, p.item)}.`,
		widget: { picture, caption: skipCount(g, s) }
	};
}

/** Grupos iguales (X1): equal groups, counting them by skip counting, repeated addition, × as «veces», arrays and word problems. */
export const groups: Activity<GroupsProblem, GroupsDemo, null> = {
	id: 'groups',
	mistakes: GROUPS_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnoseGroups(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as GroupsMistake, support),
	worked: workedGroups,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Cuenta bien los grupos.'
};
