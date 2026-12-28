import {
	answerOf,
	diagnosePlace,
	digitAt,
	digitsOf,
	MAX_BLOCKS,
	numberWord,
	PLACE_MISTAKES,
	placeCount,
	PLACE_NAME,
	PLACE_NAMES,
	placesDown,
	placesOf,
	teenTy,
	type PlaceMistake,
	type PlaceProblem
} from '$lib/math/place-value';
import type { Activity, Step, Support } from '$lib/engine/types';

/**
 * Demo Widgets: loose cubes to group into tens, a number shown as blocks with its digits and word,
 * a number whose tens can be broken into 10 units, loose tens to group into hundreds.
 */
export type PlaceDemo =
	| { type: 'group'; n: number }
	| { type: 'blocks'; n: number }
	| { type: 'break'; n: number }
	| { type: 'bundle'; n: number };

export type PlaceStep = Step<PlaceProblem, PlaceDemo>;

/** "4 decenas y 7 unidades", "1 decena", "3 decenas". */
export function placesText(parts: number[]): string {
	const out = parts
		.map((x, i) => ({ x, i }))
		.filter(({ x }) => x > 0)
		.reverse()
		.map(({ x, i }) => placeCount(x, i));
	return out.length > 1 ? `${out.slice(0, -1).join(', ')} y ${out.at(-1)}` : (out[0] ?? '0 unidades');
}

/** "las centenas", "las unidades de millar": every place name is feminine. */
export const thePlace = (i: number) => `las ${PLACE_NAMES[i]}`;
/** "una centena", "una unidad de millar". */
const aPlace = (i: number) => `una ${PLACE_NAME[i]}`;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** "a, b y c". */
const listY = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}` : xs[0]);
/** "las centenas, luego las decenas y al final las unidades". */
export const order = (k: number) =>
	[thePlace(k - 1), ...placesDown(k).slice(1, -1).map((q) => `luego ${thePlace(q)}`)].join(', ') + ' y al final las unidades';

/** Every place of a number, zeros included: "3 centenas, 0 decenas y 5 unidades". */
export const placesFull = (n: number, k = Math.max(3, digitsOf(n))) => listY(placesDown(k).map((q) => placeCount(digitAt(n, q), q)));

/**
 * The block that draws each place, with its gender baked in: the piece (singular, plural, with article;
 * `top` when it is the biggest piece shown, «placa grande» sets the flat apart from a rod) and the block
 * that ten of the place below make («una centena», «un millar»).
 */
export const BLOCKS = [
	{ piece: 'cubo', pieces: 'cubos', the: 'los cubos', top: 'cubo', made: 'una unidad', madeMany: 'unidades' },
	{ piece: 'barra', pieces: 'barras', the: 'las barras', top: 'barra', made: 'una decena', madeMany: 'decenas' },
	{ piece: 'placa', pieces: 'placas', the: 'las placas', top: 'placa grande', made: 'una centena', madeMany: 'centenas' },
	{ piece: 'cubo grande', pieces: 'cubos grandes', the: 'los cubos grandes', top: 'cubo grande', made: 'un millar', madeMany: 'millares' }
];
/** How each place sounds in a number word. */
const SOUNDS = ['', '', ' (ciento, doscientos…)', ' (mil, dos mil…)'];

/**
 * Whether the Step draws blocks for this problem (see Practice.svelte), so hints only mention a picture that is there.
 * Splits with three places or more have none: four hundreds flats would push the Keypad off a tablet screen.
 */
export const hasPicture = (p: PlaceProblem, support: Support) =>
	p.type === 'count' ||
	(p.type === 'place' && p.show === 'blocks') ||
	(support === 'guided' && (p.type === 'compose' || (p.type === 'split' && placesOf(p) === 2)));

const verb = (count: number) => (count === 1 ? 'es' : 'son');

/**
 * Why the missing part of a split is a total, not one digit: 472 = _ decenas y 2 unidades → 47,
 * 3507 = 3 millares y _ unidades → 507. Null when the higher places not given are all zero.
 */
function totalText(p: Extract<PlaceProblem, { type: 'split' }>): string | null {
	if (p.form !== 'places') return null;
	const i = p.parts.indexOf(null);
	const c = answerOf(p);
	const higher = placesDown(placesOf(p)).filter((q) => q > i && !p.parts[q] && digitAt(p.n, q) > 0);
	if (!higher.length) return null;
	const sum = higher.reduce((s, q) => s + digitAt(p.n, q) * 10 ** (q - i), 0);
	const count = higher.length === 1 ? digitAt(p.n, higher[0]) : 2;
	const said = listY(higher.map((q) => placeCount(digitAt(p.n, q), q)));
	return `${said} ${verb(count)} ${sum} ${PLACE_NAMES[i]}, y ${sum} + ${digitAt(p.n, i)} = ${placeCount(c, i)}.`;
}

function bigHint(p: PlaceProblem, mistake: PlaceMistake, support: Support, k: number): string {
	const n = target(p);
	const words = p.type === 'word' || p.type === 'name';
	const down = placesDown(k);
	switch (mistake) {
		case 'place:reversed':
		case 'place:swapped':
			return p.type === 'name'
				? `Esa palabra es de otro número, con las mismas cifras en otro orden. Mira qué cifra hay ${listY(down.map((q) => `en ${thePlace(q)}`))}.`
				: `Has cambiado las cifras de sitio. Primero se escriben ${order(k)}.`;
		case 'place:tens-as-units': {
			if (!hasPicture(p, support))
				return `Cuidado: ${listY(down.slice(0, -1).map((q) => `${aPlace(q)} vale ${10 ** q}`))}. Mira qué cifra está en cada lugar.`;
			const q = k - 2;
			if (p.type === 'count' && p.show === 'loose')
				return `Cada ${BLOCKS[q].piece} es ${aPlace(q)}: vale ${10 ** q}, no 1. Con 10 ${BLOCKS[q].pieces} se hace ${BLOCKS[k - 1].made}, que vale ${10 ** (k - 1)}.`;
			// Leave out flats and cubes the picture lacks (3040 has no flats); rods stay, as the step from 1 to 10.
			const shown = down.slice(0, -1).filter((q) => q < 2 || digitAt(n, q) > 0);
			const each = shown.map((q) => `cada ${q === k - 1 ? BLOCKS[q].top : BLOCKS[q].piece} es ${aPlace(q)} y vale ${10 ** q}`).join('; ');
			return `${cap(each)}. Cuenta ${listY(shown.map((q) => `${BLOCKS[q].the} de ${10 ** q} en ${10 ** q}`))}.`;
		}
		case 'place:wrong-place':
			return `Esa cifra está en otro lugar. ${cap(
				listY(down.map((q) => `${thePlace(q)} ${q === k - 1 ? 'van a la izquierda' : q === 0 ? 'a la derecha' : q === 1 ? 'en el medio' : 'después'}`))
			)}.`;
		case 'place:teen-ty':
			return 'Los números del 11 al 19 tienen solo 1 decena; veinte, treinta, cuarenta… tienen muchas decenas.';
		case 'place:split-ten':
			return 'Si rompes una decena, se convierte en 10 unidades. Esas 10 unidades se suman a las que ya había.';
		case 'place:value-not-count':
			if (p.type === 'place' && p.place === k - 1)
				return `Te pregunto cuántas ${PLACE_NAMES[p.place]}, no cuánto valen. Mira la cifra de ${thePlace(p.place)}.`;
			if (p.type === 'place') return `Te pregunto qué cifra está en ${thePlace(p.place)}, no cuánto vale. Escribe solo esa cifra.`;
			return 'Te pregunto cuántas hay, no cuánto valen. Cuéntalas: una, dos, tres…';
		case 'place:unregrouped':
			return 'Si en un lugar hay 10 o más, junta 10 para hacer 1 del lugar de su izquierda.';
		case 'place:missing-zero':
			if (!String(n).includes('0')) return 'Si un lugar está vacío, se escribe un 0 para guardarle el sitio.';
			return p.type === 'name'
				? `Esa palabra es de un número sin el 0. El ${n} tiene ${placesFull(n, k)}: se lee «${numberWord(n)}».`
				: `Te falta el 0. «${numberWord(n)}» son ${placesFull(n, k)}: se escribe ${n}. El 0 guarda el sitio vacío.`;
		case 'place:off-by-one':
			return 'Casi. Te falta o te sobra uno.';
		case 'place:cien':
			return '«Cien» es solo el 100 justo. Del 101 al 199 se dice «ciento»: ciento uno, ciento cinco, ciento veinte…';
		case 'place:un-mil':
			return 'El 1000 se dice solo «mil», sin «un»: mil, mil cinco, mil doscientos…';
		case 'place:digit-not-total': {
			const t = p.type === 'split' ? totalText(p) : null;
			return t
				? `Cuenta todas, no solo una cifra: ${t}`
				: `Cuenta todas, no solo una cifra: ${listY(down.slice(0, -1).map((q) => `1 ${PLACE_NAME[q]} es 10 ${PLACE_NAMES[q - 1]}`))}.`;
		}
		default:
			return words
				? `Escucha la palabra: primero dice ${thePlace(k - 1)}${SOUNDS[k - 1]}, ${order(k).split(', ').slice(1).join(', ')}.`
				: `Separa ${listY(down.map((q) => PLACE_NAMES[q]))}: mira primero ${order(k)}.`;
	}
}

function workedBig(p: PlaceProblem, k: number): string {
	const c = answerOf(p);
	const sumOf = (n: number) =>
		placesDown(k)
			.map((q) => digitAt(n, q) * 10 ** q)
			.filter((x, j, xs) => x > 0 || xs.every((y) => y > 0))
			.join(' + ');
	switch (p.type) {
		case 'count':
			return sumOf(p.n) === String(p.n)
				? `Hay ${placesFull(p.n, k)}. ¡Es el ${p.n}, ${numberWord(p.n)}!`
				: `Hay ${placesFull(p.n, k)}: ${sumOf(p.n)} = ${p.n}. ¡Es el ${p.n}, ${numberWord(p.n)}!`;
		case 'place':
			return p.place === k - 1
				? `${p.n} tiene ${placesFull(p.n, k)}. Tiene ${placeCount(c, p.place)}.`
				: `${p.n} tiene ${placesFull(p.n, k)}. En ${thePlace(p.place)} está el ${c}.`;
		case 'compose':
			return `${placesFull(c, k)} es ${c}: primero ${order(k)}. Se lee ${numberWord(c)}.`;
		case 'word':
		case 'name':
			return `${numberWord(c)} es ${c}: ${placesFull(c, k)}.`;
		case 'split': {
			if (p.form === 'sum') return `${p.n} tiene ${placesFull(p.n, k)}: ${p.n} = ${sumOf(p.n)}. Falta el ${c}.`;
			const total = totalText(p);
			if (total) return `${p.n} tiene ${placesFull(p.n, k)}. ${total[0].toUpperCase()}${total.slice(1)}`;
			const i = p.parts.indexOf(null);
			const known = p.parts.map((x) => x ?? 0);
			const kn = known.reduce((s, x, q) => s + x * 10 ** q, 0);
			return `${placesText(known)} valen ${kn}. ${p.n} − ${kn} = ${p.n - kn}, que ${verb(c)} ${placeCount(c, i)}.`;
		}
	}
}

const tensUnits = (n: number) => [n % 10, digitAt(n, 1)];
const target = (p: PlaceProblem) => (p.type === 'place' || p.type === 'split' ? p.n : answerOf(p));

function hintFor(p: PlaceProblem, mistake: PlaceMistake, support: Support): string {
	const k = placesOf(p);
	if (k > 2) return bigHint(p, mistake, support, k);
	const n = target(p);
	switch (mistake) {
		case 'place:reversed':
			return 'Has dado la vuelta a las cifras. Primero se escriben las decenas y después las unidades.';
		case 'place:tens-as-units':
			return support === 'guided' || p.type === 'count'
				? 'Cada barra roja es una decena: vale 10, no 1. Cuenta las barras de 10 en 10: 10, 20, 30…'
				: 'Cuidado: una decena vale 10. Mira qué cifra está en el sitio de las decenas.';
		case 'place:wrong-place':
			return 'Esa es la otra cifra. Las decenas van a la izquierda y las unidades a la derecha.';
		case 'place:teen-ty': {
			const twin = teenTy(n);
			const [teen, ty] = n < 20 ? [n, twin] : [twin, n];
			return teen !== null && ty !== null
				? `¡Se parecen mucho! ${numberWord(teen)} es ${teen} (1 decena y ${placeCount(teen - 10, 0)}) y ${numberWord(ty)} es ${ty} (${placeCount(ty / 10, 1)}).`
				: 'Los números del 11 al 19 tienen solo 1 decena; veinte, treinta, cuarenta… tienen muchas decenas.';
		}
		case 'place:split-ten':
			return 'Si rompes una decena, se convierte en 10 unidades. Esas 10 unidades se suman a las que ya había.';
		case 'place:value-not-count':
			return 'Te pregunto cuántas decenas, no cuánto valen. Cuenta las decenas: una, dos, tres…';
		case 'place:unregrouped':
			return p.type === 'compose'
				? `${p.parts[0]} unidades son 1 decena y ${placeCount(p.parts[0] - 10, 0)}. ¡Súmale esa decena a las decenas!`
				: 'Si hay 10 unidades o más, junta 10 en una decena nueva.';
		case 'place:missing-zero':
			return `Te falta el 0. ${numberWord(n)} son ${placeCount(n / 10, 1)} y 0 unidades: se escribe ${n}.`;
		case 'place:off-by-one':
			return 'Casi. Te falta o te sobra uno.';
		default:
			return p.type === 'word' || p.type === 'name'
				? 'Escucha la palabra: primero dice las decenas (treinta, cuarenta…) y luego las unidades.'
				: 'Separa decenas y unidades: cuenta primero las decenas y luego las unidades.';
	}
}

export function workedPlace(p: PlaceProblem): string {
	const k = placesOf(p);
	if (k > 2) return workedBig(p, k);
	const c = answerOf(p);
	switch (p.type) {
		case 'count': {
			const [u, t] = tensUnits(p.n);
			return `Hay ${placesText([u, t])}: ${Array.from({ length: t }, (_, i) => (i + 1) * 10).join(', ')} y ${u} más. ¡Es el ${p.n}, ${numberWord(p.n)}!`;
		}
		case 'place':
			return `${p.n} tiene ${placesText(tensUnits(p.n))}. Tiene ${placeCount(c, p.place)}.`;
		case 'compose':
			return p.parts[0] > 9
				? `${p.parts[0]} unidades son 1 decena y ${placeCount(p.parts[0] - 10, 0)}. En total, ${placesText(tensUnits(c))}: ${c}, ${numberWord(c)}.`
				: `${placesText(p.parts)} es ${c}: primero las decenas y luego las unidades. Se lee ${numberWord(c)}.`;
		case 'word':
		case 'name':
			return `${numberWord(c)} es ${c}: ${placesText(tensUnits(c))}.`;
		case 'split': {
			if (p.form === 'places') return `Rompemos una decena de ${p.n}: ${p.parts[1] === 1 ? 'queda' : 'quedan'} ${placeCount(p.parts[1] ?? 0, 1)} y ${p.n % 10} + 10 = ${c} unidades.`;
			const [u, t] = tensUnits(p.n);
			return `${p.n} tiene ${placesText([u, t])}: ${p.n} = ${t * 10} + ${u}. Falta el ${c}.`;
		}
	}
}

/** Place value: tens and units (N2), hundreds (N4) and thousands (N5). No written work. */
export const placeValue: Activity<PlaceProblem, PlaceDemo, null> = {
	id: 'place',
	mistakes: PLACE_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(Object.entries(p).sort(([a], [b]) => a.localeCompare(b))),
	isCorrect: (p, answer) => answer === answerOf(p),
	diagnose: (p, { answer }) => diagnosePlace(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as PlaceMistake, support),
	worked: workedPlace,
	demoNeedsDone: (w) => w.type !== 'blocks',
	refuerzo(p) {
		const n = target(p);
		const k = placesOf(p);
		if (k > 2) {
			const q = k - 2;
			if (p.type === 'count' && p.show === 'loose')
				return {
					kind: 'explore',
					text: `Vamos a hacer ${BLOCKS[k - 1].madeMany} con ${Math.floor(n / 10 ** q)} ${BLOCKS[q].pieces} de ${PLACE_NAME[q]}. Toca «Hacer ${BLOCKS[k - 1].made}».`,
					widget: { type: 'bundle', n }
				};
			// Blocks only while they stay countable on a phone: up to 3 thousands.
			const blocks = n < MAX_BLOCKS;
			const said = p.type === 'word' || p.type === 'name' ? `«${numberWord(n)}» es el ${n}` : `Mira el ${n}${blocks ? ' con bloques' : ''}`;
			return { kind: 'explore', text: `${said}: ${placesFull(n, k)}.`, widget: blocks ? { type: 'blocks', n } : undefined };
		}
		if (p.type === 'count' && p.show === 'loose')
			return { kind: 'explore', text: `Vamos a hacer decenas con ${n} cubos. Toca «Hacer una decena».`, widget: { type: 'group', n } };
		if (p.type === 'split' && p.form === 'places')
			return { kind: 'explore', text: `Toca una decena de ${n} para romperla en 10 unidades.`, widget: { type: 'break', n } };
		const word = p.type === 'word' || p.type === 'name' ? `«${numberWord(n)}» es el ${n}` : `Mira el ${n} con bloques`;
		return { kind: 'explore', text: `${word}: ${placesText(tensUnits(n))}.`, widget: { type: 'blocks', n } };
	},
	checkInText: 'Mira bien las decenas y las unidades.'
};
