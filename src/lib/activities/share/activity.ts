import type { Activity, Step } from '$lib/engine/types';
import {
	checkText,
	CHILD,
	diagnoseShare,
	divText,
	isCorrectShare,
	leftText,
	nounText,
	quotientOf,
	remainderOf,
	remText,
	SHARE_ITEMS,
	SHARE_MISTAKES,
	SHARE_X6_MISTAKES,
	type Noun,
	type ShareItem,
	type ShareMistake,
	type ShareProblem
} from '$lib/math/share';

/**
 * What a share picture shows: a reparto (children with what each got) or an agrupamiento (bags, each
 * with the same number). `counts` is what each child or bag holds; `pile` what is still to share or left over.
 */
export type SharePicture = { mode: 'share' | 'group'; item: ShareItem; counts: number[]; pile: number };

/** Demo Widget: an optional picture with an optional line under it. */
export type ShareDemo = { picture?: SharePicture; caption?: string };

export type ShareStep = Step<ShareProblem, ShareDemo>;

type WithItem = ShareProblem & { item: ShareItem };
type Division = ShareProblem & { type: 'share' | 'group' | 'bare' };
type Remainder = ShareProblem & { type: 'rem' | 'rembare' | 'needed' | 'check' | 'largest' };
/** A division to tap out: deal one by one, or fill bags. */
export type ActProblem = ShareProblem & { type: 'share' | 'group' | 'rem'; ask: 'act' };

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const cuantos = (fem: boolean) => (fem ? 'cuántas' : 'cuántos');
const art = (fem: boolean) => (fem ? 'las' : 'los');
/** The pronoun «una» or «uno». */
const una = (fem: boolean) => (fem ? 'una' : 'uno');
/** «una bolsa», «un estuche». */
export const unText = (w: Noun) => `${w.fem ? 'una' : 'un'} ${w.one}`;
const otra = (w: Noun) => `${w.fem ? 'otra' : 'otro'} ${w.one}`;
/** «1 caja llena», «3 estuches llenos». */
const fullText = (n: number, w: Noun) => `${nounText(n, w)} ${w.fem ? 'llena' : 'lleno'}${n === 1 ? '' : 's'}`;
/** «sobra 1 galleta, que no llega», «sobran 2 galletas, que no llegan». */
const leftNot = (r: number, w: Noun) => `${leftText(r, w)}, que no llega${r === 1 ? '' : 'n'}`;
const isRem = (p: ShareProblem): p is Remainder =>
	p.type === 'rem' || p.type === 'rembare' || p.type === 'needed' || p.type === 'check' || p.type === 'largest';

/** True for a reparto (sharing among children); false for an agrupamiento or a bare division. */
export const isReparto = (p: ShareProblem) => p.type === 'share' || ((p.type === 'meaning' || p.type === 'rem') && p.meaning === 'share');

/** A problem tapped out, or null. */
export const actOf = (p: ShareProblem): ActProblem | null =>
	(p.type === 'share' || p.type === 'group' || p.type === 'rem') && p.ask === 'act' ? (p as ActProblem) : null;

/** The picture once the division is done: each child with its share, or the full bags; what is left over stays in the pile. */
export function donePicture(p: WithItem): SharePicture {
	const q = quotientOf(p);
	const pile = remainderOf(p);
	return isReparto(p)
		? { mode: 'share', item: p.item, counts: Array.from({ length: p.divisor }, () => q), pile }
		: { mode: 'group', item: p.item, counts: Array.from({ length: q }, () => p.divisor), pile };
}

/** The picture a problem starts from: only a division tapped out, with everything still in the pile. */
export function startPicture(p: ShareProblem): SharePicture | null {
	const a = actOf(p);
	if (!a) return null;
	const share = isReparto(a);
	return { mode: share ? 'share' : 'group', item: a.item, counts: share ? Array.from({ length: a.divisor }, () => 0) : [], pile: a.total };
}

/** «12 galletas entre 3 niños» or «12 galletas en bolsas de 3». */
function situation(p: WithItem, share: boolean): string {
	const c = SHARE_ITEMS[p.item].container;
	return share ? `${countText(p)} entre ${nounText(p.divisor, CHILD)}` : `${countText(p)} en ${c.many} de ${p.divisor}`;
}
const countText = (p: WithItem) => nounText(p.total, SHARE_ITEMS[p.item]);

/** A division with things, before its question: «Reparte 12 galletas entre 3 niños.» */
function setupOf(p: WithItem & { ask: 'act' | 'word' }, share: boolean): string {
	const it = SHARE_ITEMS[p.item];
	if (p.ask === 'act') return share ? `Reparte ${situation(p, true)}.` : `Mete ${situation(p, false)}.`;
	return share
		? `Hay ${countText(p)} para repartir entre ${nounText(p.divisor, CHILD)} a partes iguales.`
		: `Hay ${countText(p)}. ${cap(art(it.fem))} metemos en ${it.container.many} de ${p.divisor}.`;
}

/** The question for the cociente of a division with things. */
function askOf(p: WithItem & { ask: 'act' | 'word' }, share: boolean): string {
	const it = SHARE_ITEMS[p.item];
	const c = it.container;
	if (p.ask === 'act') return share ? `¿${cap(cuantos(it.fem))} le tocan a cada ${CHILD.one}?` : `¿${cap(cuantos(c.fem))} ${c.many} llenas?`;
	return share ? `¿${cap(cuantos(it.fem))} ${it.many} le tocan a cada ${CHILD.one}?` : `¿${cap(cuantos(c.fem))} ${c.many} llenamos?`;
}

/** What the Learner is asked, shown in the Widget. */
export function questionOf(p: ShareProblem): string {
	if (isRem(p)) return remQuestion(p);
	if (p.type === 'bare')
		return p.ask === 'link'
			? `¿Cuánto es ${divText(p.total, p.divisor)}? Piensa: ? × ${p.divisor} = ${p.total}.`
			: `¿Cuánto es ${divText(p.total, p.divisor)}?`;
	if (p.type === 'meaning') {
		const s = p.meaning === 'share' ? `Repartimos ${situation(p, true)}.` : `Metemos ${situation(p, false)}.`;
		return `${s} ¿Es un reparto o un agrupamiento?`;
	}
	return `${setupOf(p, isReparto(p))} ${askOf(p, isReparto(p))}`;
}

/** The question as shown: no line break inside «12 : 3» or «? × 3 = 12». */
export const questionLine = (p: ShareProblem) => questionOf(p).replace(/ ([:×=+]) /g, '\u00a0$1\u00a0');

function remQuestion(p: Remainder): string {
	const { total: T, divisor: d } = p;
	switch (p.type) {
		case 'rem': {
			const it = SHARE_ITEMS[p.item];
			const share = isReparto(p);
			return `${setupOf(p, share)} ${p.find === 'quotient' ? askOf(p, share) : `¿${cap(cuantos(it.fem))} ${it.many} sobran?`}`;
		}
		case 'rembare':
			return p.find === 'quotient' ? `${divText(T, d)}: ¿cuántas veces cabe el ${d} en el ${T}?` : `${divText(T, d)} = ${quotientOf(p)}. ¿Cuánto sobra?`;
		case 'needed': {
			const it = SHARE_ITEMS[p.item];
			const c = it.container;
			return `Hay ${countText(p)}. En cada ${c.one} caben ${d}. ¿${cap(cuantos(c.fem))} ${c.many} hacen falta para guardar${art(it.fem)} tod${it.fem ? 'as' : 'os'}?`;
		}
		case 'check':
			return `Comprueba ${remText(T, d)}: cociente × divisor + resto.`;
		case 'largest':
			return `Dividimos entre ${d}. ¿Cuál es el resto más grande que puede sobrar?`;
	}
}

/** What goes before the answer box. */
export function entryText(p: ShareProblem): string {
	switch (p.type) {
		case 'meaning':
			return '';
		case 'bare':
			return `${divText(p.total, p.divisor)} =`;
		case 'rembare':
			return p.find === 'quotient' ? `${divText(p.total, p.divisor)} =` : 'Resto:';
		case 'check':
			return `${checkText(p.total, p.divisor)} =`;
		case 'largest':
			return 'Resto:';
		case 'needed':
			return `${cap(SHARE_ITEMS[p.item].container.many)}:`;
		case 'rem':
			if (p.find === 'remainder') return 'Resto:';
	}
	return isReparto(p) ? `Cada ${CHILD.one}:` : `${cap(SHARE_ITEMS[p.item].container.many)}:`;
}

/** The guided caption: how to do it, never the answer. */
export function guideCaption(p: ShareProblem): string {
	if (p.type === 'bare') return `Cuenta de ${p.divisor} en ${p.divisor} hasta ${p.total}.`;
	if (p.type === 'meaning') return '';
	const { total: T, divisor: d } = p;
	switch (p.type) {
		case 'rembare':
			return `Busca en la tabla del ${d} el número más grande que no pase de ${T}.`;
		case 'check':
			return `Multiplica ${quotientOf(p)} × ${d} y súmale ${remainderOf(p)}.`;
		case 'largest':
			return `El resto siempre es menor que ${d}.`;
		case 'needed': {
			const c = SHARE_ITEMS[p.item].container;
			return `Llena ${c.many} de ${d}. Si sobra algo, hace falta ${otra(c)}.`;
		}
	}
	const it = SHARE_ITEMS[p.item];
	const left = p.type === 'rem' ? ` Lo que no llega para ${otra(it.container)} sobra.` : '';
	if (p.type === 'rem' && isReparto(p))
		return `${p.ask === 'act' ? `Toca un ${CHILD.one} para darle ${una(it.fem)}.` : `Da ${una(it.fem)} a cada ${CHILD.one}, por turnos.`} Lo que no llega para todos sobra.`;
	if (isReparto(p))
		return p.ask === 'act'
			? `Toca un ${CHILD.one} para darle ${una(it.fem)}. Da ${una(it.fem)} a cada ${CHILD.one}, por turnos.`
			: `Da ${una(it.fem)} a cada ${CHILD.one}, por turnos.`;
	if (p.ask === 'act') return `Toca el botón para llenar ${unText(it.container)}.` + left;
	return p.type === 'rem'
		? `Haz ${it.container.many} de ${d} hasta que no lleguen para ${otra(it.container)}. Lo que queda fuera sobra.`
		: `Haz ${it.container.many} de ${d} hasta usar ${art(it.fem)} ${T}.`;
}

/** The line shown with the answer once it is checked. */
export function verdictOf(p: ShareProblem): string {
	if (p.type === 'meaning') return p.meaning === 'share' ? 'Es un reparto.' : 'Es un agrupamiento.';
	if (isRem(p)) return remVerdict(p);
	const q = quotientOf(p);
	const div = `${divText(p.total, p.divisor)} = ${q}`;
	if (p.type === 'bare') return `${div}, porque ${q} × ${p.divisor} = ${p.total}`;
	const it = SHARE_ITEMS[p.item];
	return isReparto(p) ? `${div}: ${nounText(q, it)} para cada ${CHILD.one}.` : `${div}: ${nounText(q, it.container)}.`;
}

function remVerdict(p: Remainder): string {
	const { total: T, divisor: d } = p;
	const q = quotientOf(p);
	const r = remainderOf(p);
	const rt = remText(T, d);
	switch (p.type) {
		case 'rembare':
			return `${rt}, porque ${checkText(T, d)} = ${T}`;
		case 'check':
			return `${checkText(T, d)} = ${T}: la división está bien.`;
		case 'largest':
			return `Al dividir entre ${d}, el resto más grande es ${d - 1}.`;
		case 'needed': {
			const it = SHARE_ITEMS[p.item];
			return `${rt}: ${fullText(q, it.container)} y ${leftText(r, it)}, así que hacen falta ${nounText(q + 1, it.container)}.`;
		}
		case 'rem': {
			const it = SHARE_ITEMS[p.item];
			return isReparto(p)
				? `${rt}: ${nounText(q, it)} para cada ${CHILD.one} y ${leftText(r, it)}.`
				: `${rt}: ${fullText(q, it.container)} y ${leftText(r, it)}.`;
		}
	}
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

/** How to find a division with a remainder: true at every support level and never the answer. */
function remMethod(p: Remainder): string {
	const { total: T, divisor: d } = p;
	switch (p.type) {
		case 'rembare':
			return `Busca en la tabla del ${d} el número más grande que no pase de ${T}. Lo que falta hasta ${T} es el resto, y siempre es menor que ${d}.`;
		case 'check':
			return `Multiplica el cociente por el divisor, ${quotientOf(p)} × ${d}, y súmale el resto, ${remainderOf(p)}.`;
		case 'largest':
			return `El resto siempre es menor que el divisor: si sobraran ${d} o más, llegaría para otro grupo de ${d}.`;
		case 'needed': {
			const it = SHARE_ITEMS[p.item];
			const c = it.container;
			return `Llena ${c.many} de ${d} hasta que no lleguen para ${otra(c)} y cuénta${art(c.fem)}. Si sobra algo, hace falta ${otra(c)} para guardarlo.`;
		}
		case 'rem': {
			const it = SHARE_ITEMS[p.item];
			const c = it.container;
			if (isReparto(p))
				return `Reparte ${art(it.fem)} ${T} ${it.many} de ${una(it.fem)} en ${una(it.fem)} entre ${art(false)} ${d} ${CHILD.many} hasta que no lleguen para todos. Lo que tiene cada ${CHILD.one} es el cociente; lo que queda, el resto, siempre menos de ${d}.`;
			return `Haz ${c.many} de ${d} con ${art(it.fem)} ${T} ${it.many} hasta que no lleguen para ${otra(c)}. ${cap(art(c.fem))} ${c.many} llen${c.fem ? 'as' : 'os'} son el cociente; lo que queda fuera, el resto, siempre menos de ${d}.`;
		}
	}
}

function remHint(p: Remainder, mistake: ShareMistake): string {
	const { total: T, divisor: d } = p;
	const how = remMethod(p);
	const q = quotientOf(p);
	const share = isReparto(p);
	const c = 'item' in p ? SHARE_ITEMS[p.item].container : null;
	switch (mistake) {
		case 'share:swapped':
			if (p.type === 'needed') return `Eso es lo que sobra, no ${art(c!.fem)} ${c!.many}. ${how}`;
			if (p.type === 'rem' || p.type === 'rembare') {
				if (p.find === 'remainder') return `Eso es el cociente; ahora buscamos lo que sobra, el resto. ${how}`;
				return `Eso es lo que sobra, el resto; ahora buscamos el cociente. ${how}`;
			}
			return how;
		case 'share:remainder-ignored':
			if (p.type === 'needed') return `Con ${nounText(q, c!)} no cabe todo: sobra algo. ${how}`;
			if (p.type === 'check') return `${q} × ${d} = ${d * q}, pero falta sumar el resto. ${how}`;
			return `${divText(T, d)} no es exacta: sí sobra algo. ${how}`;
		case 'share:remainder-too-big':
			return `El resto siempre es menor que el divisor, ${d}: si sobran ${d} o más, todavía llega para ${share ? 'otra vuelta' : `otro grupo de ${d}`}. ${how}`;
		case 'share:off-by-group':
			if (p.type === 'needed') return `Mira bien ${art(c!.fem)} ${c!.many}: ${c!.fem ? 'ninguna' : 'ninguno'} debe quedar vací${c!.fem ? 'a' : 'o'}. ${how}`;
			if (p.type === 'check') return `Revisa la multiplicación ${q} × ${d}. ${how}`;
			return share
				? `Fíjate en las vueltas: si quedan ${d} o más, llega para otra vuelta; si no llegan para todos, esa vuelta no se da. ${how}`
				: `Fíjate en los grupos: si quedan ${d} o más, cabe otro grupo de ${d}; si no llegan a ${d}, ese grupo no se hace. ${how}`;
		case 'share:divisor':
			if (share) return `${d} es el número de ${CHILD.many}, no lo que le toca a cada uno. ${how}`;
			if (c) return `${d} es lo que cabe en cada ${c.one}, no el número de ${c.many}. ${how}`;
			return `${divText(T, d)} no da ${d}. ${how}`;
		case 'share:total':
			return `${T} es lo que hay en total: hay que dividirlo. ${how}`;
		default:
			return how;
	}
}

function hintFor(p: ShareProblem, mistake: ShareMistake): string {
	if (isRem(p)) return remHint(p, mistake);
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
	if (isRem(p)) return remWorked(p);
	const { total: T, divisor: d } = p;
	const q = T / d;
	const div = `${divText(T, d)} = ${q}`;
	if (p.type === 'bare')
		return `Contamos de ${d} en ${d} hasta ${T}: ${Array.from({ length: q }, (_, i) => (i + 1) * d).join(', ')}. El ${d} cabe ${q} veces: ${q} × ${d} = ${T}. Por eso ${div}.`;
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

/** «0, 1, 2 o 3». */
const orList = (ns: number[]) => (ns.length === 1 ? `${ns[0]}` : `${ns.slice(0, -1).join(', ')} o ${ns[ns.length - 1]}`);

function remWorked(p: Remainder): string {
	const { total: T, divisor: d } = p;
	const q = quotientOf(p);
	const r = remainderOf(p);
	const rt = remText(T, d);
	const check = `${checkText(T, d)} = ${T}`;
	switch (p.type) {
		case 'largest':
			return `El resto siempre es menor que el divisor. Al dividir entre ${d} puede sobrar ${orList(Array.from({ length: d }, (_, i) => i))}; si sobraran ${d}, llegaría para otro grupo. El más grande es ${d - 1}.`;
		case 'check':
			return `Multiplicamos el cociente por el divisor: ${q} × ${d} = ${d * q}. Sumamos el resto: ${d * q} + ${r} = ${T}. Da el dividendo, ${T}, así que la división está bien.`;
		case 'rembare':
			return `Buscamos en la tabla del ${d}: ${q} × ${d} = ${d * q} no pasa de ${T}, pero ${q + 1} × ${d} = ${d * (q + 1)} sí. El cociente es ${q} y el resto, ${T} − ${d * q} = ${r}. ${rt}.`;
		case 'needed': {
			const it = SHARE_ITEMS[p.item];
			const c = it.container;
			return `${rt}: se llenan ${nounText(q, c)} y ${leftText(r, it)}. Para guardar lo que sobra hace falta ${otra(c)}: ${q} + 1 = ${nounText(q + 1, c)}.`;
		}
		case 'rem': {
			const it = SHARE_ITEMS[p.item];
			const c = it.container;
			if (isReparto(p))
				return `Repartimos ${art(it.fem)} ${T} ${it.many} de ${una(it.fem)} en ${una(it.fem)} entre ${art(false)} ${d} ${CHILD.many}. A cada ${CHILD.one} le tocan ${q} y ${leftNot(r, it)} para todos. ${check}. ${rt}.`;
			return `Hacemos ${c.many} de ${d} con ${art(it.fem)} ${T} ${it.many}: se llenan ${nounText(q, c)} y ${leftNot(r, it)} para ${otra(c)}. ${check}. ${rt}.`;
		}
	}
}

function remRefuerzo(p: Remainder): ShareStep {
	const { total: T, divisor: d } = p;
	const q = quotientOf(p);
	const r = remainderOf(p);
	const caption = remText(T, d);
	const groups = (item: ShareItem, counts: number[], pile: number): SharePicture => ({ mode: 'group', item, counts, pile });
	switch (p.type) {
		case 'largest':
			return {
				kind: 'explore',
				text: `Si sobran ${d}, se puede llenar otro grupo de ${d}, como este. Por eso al dividir entre ${d} el resto siempre es menor que ${d}: como mucho, ${d - 1}.`,
				widget: { picture: groups('galleta', [d], d - 1), caption: `${d - 1} es menor que ${d}` }
			};
		case 'rembare':
		case 'check':
			return {
				kind: 'explore',
				text: `${divText(T, d)}: ¿cuántos grupos de ${d} caben en ${T}? Señala cada grupo y cuenta: hay ${q}, ${q} × ${d} = ${d * q}. Fuera ${leftText(r)}, menos de ${d}: ${checkText(T, d)} = ${T}.`,
				widget: {
					picture: groups(
						'galleta',
						Array.from({ length: q }, () => d),
						r
					),
					caption
				}
			};
		case 'needed': {
			const it = SHARE_ITEMS[p.item];
			const c = it.container;
			return {
				kind: 'explore',
				text: `Aquí están ${art(it.fem)} ${T} ${it.many} en ${c.many} de ${d}: ${fullText(q, c)} y ${unText(c)} más para ${r === 1 ? `${it.fem ? 'la' : 'el'} que sobra` : `${art(it.fem)} ${r} que sobran`}. Señala cada ${c.one} y cuenta: ${nounText(q + 1, c)}.`,
				widget: { picture: groups(p.item, [...Array.from({ length: q }, () => d), r], 0), caption: `${q} + 1 = ${q + 1}` }
			};
		}
		case 'rem': {
			const it = SHARE_ITEMS[p.item];
			const c = it.container;
			const text = isReparto(p)
				? `Aquí están ${art(it.fem)} ${T} ${it.many} repartid${it.fem ? 'as' : 'os'} entre ${art(false)} ${d} ${CHILD.many}. Señala cada ${CHILD.one} y cuenta lo que tiene: ${nounText(q, it)}. Fuera ${leftNot(r, it)} para todos.`
				: `Aquí están ${art(it.fem)} ${T} ${it.many} en ${c.many} de ${d}. Señala cada ${c.one} y cuenta: ${fullText(q, c)}. Fuera ${leftNot(r, it)} para ${otra(c)}.`;
			return { kind: 'explore', text, widget: { picture: donePicture(p), caption } };
		}
	}
}

function refuerzoFor(p: ShareProblem): ShareStep {
	if (isRem(p)) return remRefuerzo(p);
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
	const it = SHARE_ITEMS[p.item];
	const c = it.container;
	const text = isReparto(p)
		? `Aquí están ${art(it.fem)} ${T} ${it.many} repartid${it.fem ? 'as' : 'os'} entre ${art(false)} ${d} ${CHILD.many}. Señala cada ${CHILD.one} y cuenta lo que tiene: ${nounText(q, it)}. Es un reparto.`
		: `Aquí están ${art(it.fem)} ${T} ${it.many} en ${c.many} de ${d}. Señala cada ${c.one} y cuenta: ${nounText(q, c)}. Es un agrupamiento.`;
	return { kind: 'explore', text, widget: { picture, caption: `${divText(T, d)} = ${q}` } };
}

/**
 * Repartir (X5): exact division as reparto (sharing) and as agrupamiento (grouping), written «:» and linked to
 * the tables. División con resto (X6): what is left over, the cociente and the resto, and the check.
 */
export const share: Activity<ShareProblem, ShareDemo, null> = {
	id: 'share',
	mistakes: [...SHARE_MISTAKES, ...SHARE_X6_MISTAKES],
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
