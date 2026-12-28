import type { Activity, Step, Support } from '$lib/engine/types';
import {
	CHILD,
	diagnoseShare,
	divText,
	isCorrectShare,
	nounText,
	quotientOf,
	SHARE_ITEMS,
	SHARE_MISTAKES,
	type ShareItem,
	type ShareMistake,
	type ShareProblem
} from '$lib/math/share';

/**
 * What a share picture shows: a reparto (children with what each got) or an agrupamiento (bags, each
 * with the same number). `counts` is what each child or bag holds; `pile` what is still to share.
 */
export type SharePicture = { mode: 'share' | 'group'; item: ShareItem; counts: number[]; pile: number };

/** Demo Widget: an optional picture with an optional line under it. */
export type ShareDemo = { picture?: SharePicture; caption?: string };

export type ShareStep = Step<ShareProblem, ShareDemo>;

type Things = ShareProblem & { type: 'share' | 'group' };
type Division = ShareProblem & { type: 'share' | 'group' | 'bare' };

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const cuantos = (fem: boolean) => (fem ? 'cuántas' : 'cuántos');
const art = (fem: boolean) => (fem ? 'las' : 'los');
const una = (fem: boolean) => (fem ? 'una' : 'uno');

/** The picture once the division is done: each child with its share, or the full bags. */
export function donePicture(p: ShareProblem & { item: ShareItem }): SharePicture {
	const q = p.total / p.divisor;
	const share = p.type === 'share' || (p.type === 'meaning' && p.meaning === 'share');
	return share
		? { mode: 'share', item: p.item, counts: Array.from({ length: p.divisor }, () => q), pile: 0 }
		: { mode: 'group', item: p.item, counts: Array.from({ length: q }, () => p.divisor), pile: 0 };
}

/** The picture a problem starts from: only a division tapped out, with everything still in the pile. */
export function startPicture(p: ShareProblem): SharePicture | null {
	if ((p.type !== 'share' && p.type !== 'group') || p.ask !== 'act') return null;
	return { mode: p.type, item: p.item, counts: p.type === 'share' ? Array.from({ length: p.divisor }, () => 0) : [], pile: p.total };
}

/** «12 galletas entre 3 niños» or «12 galletas en bolsas de 3». */
function situation(p: ShareProblem & { item: ShareItem }, share: boolean): string {
	const c = SHARE_ITEMS[p.item].container;
	return share ? `${countText(p)} entre ${nounText(p.divisor, CHILD)}` : `${countText(p)} en ${c.many} de ${p.divisor}`;
}
const countText = (p: ShareProblem & { item: ShareItem }) => nounText(p.total, SHARE_ITEMS[p.item]);

/** What the Learner is asked, shown in the Widget. */
export function questionOf(p: ShareProblem): string {
	if (p.type === 'bare') return p.ask === 'link' ? `¿Cuánto es ${divText(p.total, p.divisor)}? Piensa: ? × ${p.divisor} = ${p.total}.` : `¿Cuánto es ${divText(p.total, p.divisor)}?`;
	const it = SHARE_ITEMS[p.item];
	const c = it.container;
	if (p.type === 'meaning') {
		const s = p.meaning === 'share' ? `Repartimos ${situation(p, true)}.` : `Metemos ${situation(p, false)}.`;
		return `${s} ¿Es un reparto o un agrupamiento?`;
	}
	if (p.ask === 'act')
		return p.type === 'share'
			? `Reparte ${situation(p, true)}. ¿${cap(cuantos(it.fem))} le tocan a cada ${CHILD.one}?`
			: `Mete ${situation(p, false)}. ¿${cap(cuantos(c.fem))} ${c.many} llenas?`;
	return p.type === 'share'
		? `Hay ${countText(p)} para repartir entre ${nounText(p.divisor, CHILD)} a partes iguales. ¿${cap(cuantos(it.fem))} ${it.many} le tocan a cada ${CHILD.one}?`
		: `Hay ${countText(p)}. ${cap(art(it.fem))} metemos en ${c.many} de ${p.divisor}. ¿${cap(cuantos(c.fem))} ${c.many} llenamos?`;
}

/** What goes before the answer box. */
export function entryText(p: ShareProblem): string {
	if (p.type === 'meaning') return '';
	if (p.type === 'bare') return `${divText(p.total, p.divisor)} =`;
	return p.type === 'share' ? `Cada ${CHILD.one}:` : `${cap(SHARE_ITEMS[p.item].container.many)}:`;
}

/** The guided caption: how to do it, never the answer. */
export function guideCaption(p: ShareProblem): string {
	if (p.type === 'bare') return `Cuenta de ${p.divisor} en ${p.divisor} hasta ${p.total}.`;
	if (p.type === 'meaning') return '';
	const it = SHARE_ITEMS[p.item];
	if (p.type === 'share') return p.ask === 'act' ? `Toca un ${CHILD.one} para darle ${una(it.fem)}. Da ${una(it.fem)} a cada ${CHILD.one}, por turnos.` : `Da ${una(it.fem)} a cada ${CHILD.one}, por turnos.`;
	return p.ask === 'act' ? `Toca el botón para llenar ${it.container.fem ? 'una' : 'un'} ${it.container.one}.` : `Haz ${it.container.many} de ${p.divisor} hasta usar ${art(it.fem)} ${p.total}.`;
}

/** The line shown with the answer once it is checked. */
export function verdictOf(p: ShareProblem): string {
	if (p.type === 'meaning') return p.meaning === 'share' ? 'Es un reparto.' : 'Es un agrupamiento.';
	const q = quotientOf(p);
	const div = `${divText(p.total, p.divisor)} = ${q}`;
	if (p.type === 'bare') return `${div}, porque ${q} × ${p.divisor} = ${p.total}`;
	const it = SHARE_ITEMS[p.item];
	return p.type === 'share' ? `${div}: ${nounText(q, it)} para cada ${CHILD.one}.` : `${div}: ${nounText(q, it.container)}.`;
}

/** How to find it, true at every support level and never the answer. */
function method(p: Division): string {
	const { total: T, divisor: d } = p;
	if (p.type === 'bare') return `¿Cuántas veces cabe el ${d} en el ${T}? Cuenta de ${d} en ${d} hasta ${T}: ? × ${d} = ${T}.`;
	const it = SHARE_ITEMS[p.item];
	const c = it.container;
	if (p.type === 'share')
		return `Reparte ${art(it.fem)} ${T} ${it.many} de ${una(it.fem)} en ${una(it.fem)} entre ${art(false)} ${d} ${CHILD.many} y cuenta ${cuantos(it.fem)} tiene un ${CHILD.one}: ${d} × ? = ${T}.`;
	return `Haz ${c.many} de ${d} hasta usar ${art(it.fem)} ${T} ${it.many} y cuenta ${art(c.fem)} ${c.many}: ? × ${d} = ${T}.`;
}

function hintFor(p: ShareProblem, mistake: ShareMistake): string {
	if (p.type === 'meaning') {
		const c = SHARE_ITEMS[p.item].container;
		return `En un reparto sabemos cuántos ${CHILD.many} hay y buscamos cuánto le toca a cada uno. En un agrupamiento sabemos cuánto va en cada ${c.one} y buscamos ${cuantos(c.fem)} ${c.many} salen.`;
	}
	const { total: T, divisor: d } = p;
	const how = method(p);
	switch (mistake) {
		case 'share:divisor':
			if (p.type === 'share') return `${d} es el número de ${CHILD.many}, no lo que le toca a cada uno. ${how}`;
			if (p.type === 'group') {
				const c = SHARE_ITEMS[p.item].container;
				return `${d} es lo que va en cada ${c.one}, no el número de ${c.many}. ${how}`;
			}
			return `${divText(T, d)} no da ${d}. ${how}`;
		case 'share:total':
			return `${T} es lo que hay en total: hay que dividirlo. ${how}`;
		case 'share:multiplied':
			return `No multipliques ${T} por ${d}: hay que dividir. ${how}`;
		case 'share:off-by-one':
			return `Casi. ${how}`;
		default:
			return how;
	}
}

export function workedShare(p: ShareProblem): string {
	const { total: T, divisor: d } = p;
	const q = T / d;
	const div = `${divText(T, d)} = ${q}`;
	if (p.type === 'bare') return `Contamos de ${d} en ${d} hasta ${T}: ${Array.from({ length: q }, (_, i) => (i + 1) * d).join(', ')}. El ${d} cabe ${q} veces: ${q} × ${d} = ${T}. Por eso ${div}.`;
	const it = SHARE_ITEMS[p.item];
	const c = it.container;
	if (p.type === 'meaning') {
		if (p.meaning === 'share')
			return `Sabemos cuántos ${CHILD.many} hay, ${d}, y buscamos cuánto le toca a cada uno: es un reparto. ${div}: ${nounText(q, it)} para cada ${CHILD.one}.`;
		return `Sabemos cuánto va en cada ${c.one}, ${d}, y buscamos ${cuantos(c.fem)} ${c.many} salen: es un agrupamiento. ${div}: ${nounText(q, c)}.`;
	}
	if (p.type === 'share')
		return `Repartimos ${art(it.fem)} ${T} ${it.many} de ${una(it.fem)} en ${una(it.fem)} entre ${art(false)} ${d} ${CHILD.many}. A cada ${CHILD.one} le tocan ${q}: son ${d} grupos de ${q}, ${d} × ${q} = ${T}. ${div}.`;
	return `Hacemos ${c.many} de ${d} hasta usar ${art(it.fem)} ${T} ${it.many}: salen ${nounText(q, c)}, ${q} × ${d} = ${T}. ${div}.`;
}

function refuerzoFor(p: ShareProblem): ShareStep {
	const { total: T, divisor: d } = p;
	const q = T / d;
	if (p.type === 'bare') {
		const counts = Array.from({ length: q }, () => d);
		return {
			kind: 'explore',
			text: `${divText(T, d)}: ¿cuántos grupos de ${d} hay en ${T}? Señala cada grupo y cuenta de ${d} en ${d}. Hay ${q} grupos: ${q} × ${d} = ${T}.`,
			widget: { picture: { mode: 'group', item: 'galleta', counts, pile: 0 }, caption: `${divText(T, d)} = ${q}` }
		};
	}
	const picture = donePicture(p);
	const share = p.type === 'share' || (p.type === 'meaning' && p.meaning === 'share');
	const it = SHARE_ITEMS[p.item];
	const c = it.container;
	const text = share
		? `Aquí están ${art(it.fem)} ${T} ${it.many} repartid${it.fem ? 'as' : 'os'} entre ${art(false)} ${d} ${CHILD.many}. Señala cada ${CHILD.one} y cuenta lo que tiene: ${nounText(q, it)}. Es un reparto.`
		: `Aquí están ${art(it.fem)} ${T} ${it.many} en ${c.many} de ${d}. Señala cada ${c.one} y cuenta: ${nounText(q, c)}. Es un agrupamiento.`;
	return { kind: 'explore', text, widget: { picture, caption: `${divText(T, d)} = ${q}` } };
}

/** Repartir (X5): exact division as reparto (sharing) and as agrupamiento (grouping), written «:» and linked to the tables. */
export const share: Activity<ShareProblem, ShareDemo, null> = {
	id: 'share',
	mistakes: SHARE_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: (p, answer) => isCorrectShare(p, answer),
	diagnose: (p, { answer }) => diagnoseShare(p, answer),
	hint: (p, mistake) => hintFor(p, mistake as ShareMistake),
	worked: workedShare,
	demoNeedsDone: () => false,
	refuerzo: refuerzoFor,
	checkInText: 'Reparte o haz grupos iguales.'
};

