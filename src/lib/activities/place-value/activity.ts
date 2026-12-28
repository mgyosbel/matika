import {
	answerOf,
	diagnosePlace,
	digitAt,
	numberWord,
	PLACE_MISTAKES,
	placeCount,
	teenTy,
	type PlaceMistake,
	type PlaceProblem
} from '$lib/math/place-value';
import type { Activity, Step, Support } from '$lib/engine/types';

/**
 * Demo Widgets: loose cubes to group into tens, a number shown as blocks with its digits and word,
 * a number whose tens can be broken into 10 units.
 */
export type PlaceDemo = { type: 'group'; n: number } | { type: 'blocks'; n: number } | { type: 'break'; n: number };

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

const tensUnits = (n: number) => [n % 10, digitAt(n, 1)];
const target = (p: PlaceProblem) => (p.type === 'place' || p.type === 'split' ? p.n : answerOf(p));

function hintFor(p: PlaceProblem, mistake: PlaceMistake, support: Support): string {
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

/** Place value: tens and units (N2), extendable to more places (N4, N5). No written work. */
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
		if (p.type === 'count' && p.show === 'loose')
			return { kind: 'explore', text: `Vamos a hacer decenas con ${n} cubos. Toca «Hacer una decena».`, widget: { type: 'group', n } };
		if (p.type === 'split' && p.form === 'places')
			return { kind: 'explore', text: `Toca una decena de ${n} para romperla en 10 unidades.`, widget: { type: 'break', n } };
		const word = p.type === 'word' || p.type === 'name' ? `«${numberWord(n)}» es el ${n}` : `Mira el ${n} con bloques`;
		return { kind: 'explore', text: `${word}: ${placesText(tensUnits(n))}.`, widget: { type: 'blocks', n } };
	},
	checkInText: 'Mira bien las decenas y las unidades.'
};
