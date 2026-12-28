import {
	answerOf,
	diagnosePlace,
	digitAt,
	isHundreds,
	numberWord,
	PLACE_MISTAKES,
	placeCount,
	PLACE_NAMES,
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

/** Every place of a three-digit number, zeros included: "3 centenas, 0 decenas y 5 unidades". */
export const placesFull = (n: number) => `${placeCount(digitAt(n, 2), 2)}, ${placeCount(digitAt(n, 1), 1)} y ${placeCount(n % 10, 0)}`;

/**
 * Whether the Step draws blocks for this problem (see Practice.svelte), so hints only mention a picture that is there.
 * Hundreds splits have none: four hundreds flats would push the Keypad off a tablet screen.
 */
export const hasPicture = (p: PlaceProblem, support: Support) =>
	p.type === 'count' ||
	(p.type === 'place' && p.show === 'blocks') ||
	(support === 'guided' && (p.type === 'compose' || (p.type === 'split' && !isHundreds(p))));

const verb = (count: number) => (count === 1 ? 'es' : 'son');

/** Why the missing part of a split is a total, not one digit: 472 = _ decenas y 2 unidades → 47. */
function totalText(p: Extract<PlaceProblem, { type: 'split' }>): string | null {
	const i = p.parts.indexOf(null);
	const c = answerOf(p);
	const [u, t, h] = [0, 1, 2].map((q) => digitAt(p.n, q));
	if (p.form !== 'places') return null;
	if (i === 1 && p.parts.length === 2)
		return `${placeCount(h, 2)} ${verb(h)} ${h * 10} decenas, y ${h * 10} + ${t} = ${placeCount(c, 1)}.`;
	if (i === 0 && p.parts[1] === 0) return `${placeCount(t, 1)} ${verb(t)} ${t * 10} unidades, y ${t * 10} + ${u} = ${placeCount(c, 0)}.`;
	return null;
}

function hundredsHint(p: PlaceProblem, mistake: PlaceMistake, support: Support): string {
	const n = target(p);
	const words = p.type === 'word' || p.type === 'name';
	switch (mistake) {
		case 'place:reversed':
		case 'place:swapped':
			return p.type === 'name'
				? 'Esa palabra es de otro número, con las mismas cifras en otro orden. Mira qué cifra hay en las centenas, en las decenas y en las unidades.'
				: 'Has cambiado las cifras de sitio. Primero se escriben las centenas, luego las decenas y al final las unidades.';
		case 'place:tens-as-units':
			if (!hasPicture(p, support)) return 'Cuidado: una centena vale 100 y una decena vale 10. Mira qué cifra está en cada lugar.';
			return p.type === 'count' && p.show === 'loose'
				? 'Cada barra es una decena: vale 10, no 1. Con 10 barras se hace una centena, que vale 100.'
				: 'Cada placa grande es una centena y vale 100; cada barra es una decena y vale 10. Cuenta las placas de 100 en 100 y las barras de 10 en 10.';
		case 'place:wrong-place':
			return 'Esa cifra está en otro lugar. Las centenas van a la izquierda, las decenas en el medio y las unidades a la derecha.';
		case 'place:teen-ty':
			return 'Los números del 11 al 19 tienen solo 1 decena; veinte, treinta, cuarenta… tienen muchas decenas.';
		case 'place:split-ten':
			return 'Si rompes una decena, se convierte en 10 unidades. Esas 10 unidades se suman a las que ya había.';
		case 'place:value-not-count':
			if (p.type === 'place' && p.place === 2) return 'Te pregunto cuántas centenas, no cuánto valen. Mira la cifra de las centenas.';
			if (p.type === 'place') return `Te pregunto qué cifra está en las ${PLACE_NAMES[p.place]}, no cuánto vale. Escribe solo esa cifra.`;
			return 'Te pregunto cuántas hay, no cuánto valen. Cuéntalas: una, dos, tres…';
		case 'place:unregrouped':
			return 'Si en un lugar hay 10 o más, junta 10 para hacer 1 del lugar de su izquierda.';
		case 'place:missing-zero':
			if (!String(n).includes('0')) return 'Si un lugar está vacío, se escribe un 0 para guardarle el sitio.';
			return p.type === 'name'
				? `Esa palabra es de un número sin el 0. El ${n} tiene ${placesFull(n)}: se lee «${numberWord(n)}».`
				: `Te falta el 0. «${numberWord(n)}» son ${placesFull(n)}: se escribe ${n}. El 0 guarda el sitio vacío.`;
		case 'place:off-by-one':
			return 'Casi. Te falta o te sobra uno.';
		case 'place:cien':
			return '«Cien» es solo el 100 justo. Del 101 al 199 se dice «ciento»: ciento uno, ciento cinco, ciento veinte…';
		case 'place:digit-not-total': {
			const t = p.type === 'split' ? totalText(p) : null;
			return t
				? `Cuenta todas, no solo una cifra: ${t}`
				: 'Cuenta todas, no solo una cifra: 1 centena es 10 decenas y 1 decena es 10 unidades.';
		}
		default:
			return words
				? 'Escucha la palabra: primero dice las centenas (ciento, doscientos…), luego las decenas y al final las unidades.'
				: 'Separa centenas, decenas y unidades: mira primero las centenas, luego las decenas y al final las unidades.';
	}
}

function workedHundreds(p: PlaceProblem): string {
	const c = answerOf(p);
	switch (p.type) {
		case 'count': {
			const [u, t, h] = [0, 1, 2].map((q) => digitAt(p.n, q));
			return `Hay ${placesFull(p.n)}: ${h * 100} + ${t * 10} + ${u} = ${p.n}. ¡Es el ${p.n}, ${numberWord(p.n)}!`;
		}
		case 'place':
			return p.place === 2
				? `${p.n} tiene ${placesFull(p.n)}. Tiene ${placeCount(c, 2)}.`
				: `${p.n} tiene ${placesFull(p.n)}. En las ${PLACE_NAMES[p.place]} está el ${c}.`;
		case 'compose':
			return `${placesFull(c)} es ${c}: primero las centenas, luego las decenas y al final las unidades. Se lee ${numberWord(c)}.`;
		case 'word':
		case 'name':
			return `${numberWord(c)} es ${c}: ${placesFull(c)}.`;
		case 'split': {
			const [u, t, h] = [0, 1, 2].map((q) => digitAt(p.n, q));
			if (p.form === 'sum') return `${p.n} tiene ${placesFull(p.n)}: ${p.n} = ${h * 100} + ${t * 10} + ${u}. Falta el ${c}.`;
			const total = totalText(p);
			if (total) return `${p.n} tiene ${placesFull(p.n)}. ${total[0].toUpperCase()}${total.slice(1)}`;
			const i = p.parts.indexOf(null);
			const known = p.parts.map((x) => x ?? 0);
			const k = known.reduce((s, x, q) => s + x * 10 ** q, 0);
			return `${placesText(known)} valen ${k}. ${p.n} − ${k} = ${p.n - k}, que ${verb(c)} ${placeCount(c, i)}.`;
		}
	}
}

const tensUnits = (n: number) => [n % 10, digitAt(n, 1)];
const target = (p: PlaceProblem) => (p.type === 'place' || p.type === 'split' ? p.n : answerOf(p));

function hintFor(p: PlaceProblem, mistake: PlaceMistake, support: Support): string {
	if (isHundreds(p)) return hundredsHint(p, mistake, support);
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
				? `¡Se parecen mucho! ${numberWord(teen)} es ${teen} (1 decena y ${teen - 10} unidades) y ${numberWord(ty)} es ${ty} (${ty / 10} decenas).`
				: 'Los números del 11 al 19 tienen solo 1 decena; veinte, treinta, cuarenta… tienen muchas decenas.';
		}
		case 'place:split-ten':
			return 'Si rompes una decena, se convierte en 10 unidades. Esas 10 unidades se suman a las que ya había.';
		case 'place:value-not-count':
			return 'Te pregunto cuántas decenas, no cuánto valen. Cuenta las decenas: una, dos, tres…';
		case 'place:unregrouped':
			return p.type === 'compose'
				? `${p.parts[0]} unidades son 1 decena y ${p.parts[0] - 10} unidades. ¡Súmale esa decena a las decenas!`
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
	if (isHundreds(p)) return workedHundreds(p);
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
				? `${p.parts[0]} unidades son 1 decena y ${p.parts[0] - 10} unidades. En total, ${placesText(tensUnits(c))}: ${c}, ${numberWord(c)}.`
				: `${placesText(p.parts)} es ${c}: primero las decenas y luego las unidades. Se lee ${numberWord(c)}.`;
		case 'word':
		case 'name':
			return `${numberWord(c)} es ${c}: ${placesText(tensUnits(c))}.`;
		case 'split': {
			if (p.form === 'places') return `Rompemos una decena de ${p.n}: quedan ${placeCount(p.parts[1] ?? 0, 1)} y ${p.n % 10} + 10 = ${c} unidades.`;
			const [u, t] = tensUnits(p.n);
			return `${p.n} tiene ${placesText([u, t])}: ${p.n} = ${t * 10} + ${u}. Falta el ${c}.`;
		}
	}
}

/** Place value: tens and units (N2) and hundreds (N4). No written work. */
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
		if (isHundreds(p)) {
			if (p.type === 'count' && p.show === 'loose')
				return {
					kind: 'explore',
					text: `Vamos a hacer centenas con ${Math.floor(n / 10)} barras de decena. Toca «Hacer una centena».`,
					widget: { type: 'bundle', n }
				};
			const said = p.type === 'word' || p.type === 'name' ? `«${numberWord(n)}» es el ${n}` : `Mira el ${n} con bloques`;
			return { kind: 'explore', text: `${said}: ${placesFull(n)}.`, widget: { type: 'blocks', n } };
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
