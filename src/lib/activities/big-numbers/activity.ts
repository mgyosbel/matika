import type { Activity, Step, Support } from '$lib/engine/types';
import {
	answerOf,
	BIG_MISTAKES,
	BIG_PLACE_CODES,
	BIG_PLACE_NAMES,
	bigDigitAt,
	bigDigitsOf,
	bigNumberWord,
	bigPlaceCount,
	bigTriads,
	compareSign,
	diagnoseBig,
	expandedParts,
	firstDiffPlace,
	formatBig,
	isCorrectBig,
	periodsText,
	sortedOrder,
	type BigMistake,
	type BigNumberProblem
} from '$lib/math/big-numbers';

/** Demo Widgets for N8 (Grandes números). */
export type BigNumberDemo = { type: 'table'; n: number; highlight?: number } | { type: 'grouping'; nums: number[] } | { type: 'compare'; a: number; b: number };

export type BigNumberStep = Step<BigNumberProblem, BigNumberDemo>;

const GROUPS_RULE = 'Los números grandes se separan de 3 en 3 desde la derecha: Millones | Millares | Unidades.';
const AGREEMENT_RULE = 'Se dice «un millón» en singular, «dos millones» en plural, «mil» sin «un», «cien mil» y «veintiún mil» o «veintiún millones».';

function numericTarget(p: BigNumberProblem): number {
	if (p.type === 'word' || p.type === 'name' || p.type === 'place' || p.type === 'split') return p.n;
	if (p.type === 'compose') return Number(answerOf(p));
	if (p.type === 'compare') return Math.max(p.a, p.b);
	return Math.max(...p.nums);
}

/** Clear Spanish prompt shown in Practice when requested (always in Reto!). */
export function askOf(p: BigNumberProblem): string {
	switch (p.type) {
		case 'place':
			return p.ask === 'digit'
				? `¿Qué cifra está en las ${BIG_PLACE_NAMES[p.place]} (${BIG_PLACE_CODES[p.place]})?`
				: `¿Cuánto vale la cifra de las ${BIG_PLACE_NAMES[p.place]} (${BIG_PLACE_CODES[p.place]})?`;
		case 'word':
			return 'Escribe el número con cifras.';
		case 'name':
			return '¿Cómo se lee este número?';
		case 'compose':
			return 'Escribe el número con cifras.';
		case 'split':
			return '¿Qué número falta en la descomposición?';
		case 'compare':
			return 'Elige el signo correcto: <, = o >.';
		case 'order':
			return p.dir === 'asc' ? 'Toca los números de menor a mayor.' : 'Toca los números de mayor a menor.';
	}
}

function periodBreakdown(n: number): string {
	const { millions, thousands, units } = bigTriads(n);
	const parts: string[] = [];
	if (millions > 0) parts.push(millions === 1 ? '1 millón' : `${millions} millones`);
	if (thousands > 0) parts.push(`${String(thousands).padStart(millions > 0 ? 3 : 1, '0')} en los millares`);
	else if (millions > 0) parts.push('000 en los millares');
	parts.push(`${String(units).padStart(millions > 0 || thousands > 0 ? 3 : 1, '0')} en las unidades`);
	return parts.join(', ');
}

function workedBig(p: BigNumberProblem): string {
	switch (p.type) {
		case 'place': {
			const d = bigDigitAt(p.n, p.place);
			const val = d * 10 ** p.place;
			return p.ask === 'digit'
				? `En ${formatBig(p.n)} (${periodBreakdown(p.n)}), la cifra de las ${BIG_PLACE_NAMES[p.place]} (${BIG_PLACE_CODES[p.place]}) es ${d}.`
				: `En ${formatBig(p.n)}, la cifra ${d} está en las ${BIG_PLACE_NAMES[p.place]} (${BIG_PLACE_CODES[p.place]}): vale ${formatBig(val)}.`;
		}
		case 'word':
		case 'name':
			return `«${bigNumberWord(p.n)}» se escribe ${formatBig(p.n)} (${periodBreakdown(p.n)}).`;
		case 'compose': {
			const total = Number(answerOf(p));
			return `${periodsText(p.millions, p.thousands, p.units)} es ${formatBig(total)}: cada grupo después del primero lleva 3 cifras.`;
		}
		case 'split': {
			const sum = expandedParts(p.n)
				.map((part) => formatBig(part.value))
				.join(' + ');
			return `${formatBig(p.n)} = ${sum}. Falta ${formatBig(Number(answerOf(p)))}.`;
		}
		case 'compare': {
			const op = compareSign(p.a, p.b);
			if (op === '=') return `${formatBig(p.a)} y ${formatBig(p.b)} tienen las mismas cifras en cada lugar: son iguales (=).`;
			if (bigDigitsOf(p.a) !== bigDigitsOf(p.b)) {
				return `${formatBig(p.a)} tiene ${bigDigitsOf(p.a)} cifras y ${formatBig(p.b)} tiene ${bigDigitsOf(p.b)}: ${formatBig(p.a)} ${op} ${formatBig(p.b)}.`;
			}
			const diff = firstDiffPlace(p.a, p.b);
			return `Comparamos desde la izquierda: en las ${BIG_PLACE_NAMES[diff]} (${BIG_PLACE_CODES[diff]}), ${bigDigitAt(p.a, diff)} ${op} ${bigDigitAt(p.b, diff)}. Así que ${formatBig(p.a)} ${op} ${formatBig(p.b)}.`;
		}
		case 'order': {
			const ordered = sortedOrder(p.nums, p.dir)
				.map((x) => formatBig(x))
				.join(p.dir === 'asc' ? ' < ' : ' > ');
			return `Orden correcto (${p.dir === 'asc' ? 'de menor a mayor' : 'de mayor a menor'}): ${ordered}.`;
		}
	}
}

function hintFor(p: BigNumberProblem, mistake: BigMistake, support: Support): string {
	const guide = support === 'guided' ? ` ${GROUPS_RULE}` : '';
	switch (mistake) {
		case 'big-numbers:million-as-hundred-thousand':
			return `Un millón es 1\u202f000\u202f000 (7 cifras: un 1 seguido de seis ceros). Cien mil solo tiene 6 cifras (100\u202f000).${guide}`;
		case 'big-numbers:missing-zero': {
			if (p.type === 'place' || p.type === 'split') {
				return `Te falta algún cero. Cuenta cuántas posiciones hay a la derecha de las ${BIG_PLACE_NAMES[p.type === 'place' ? p.place : p.missingPlace]} (${BIG_PLACE_CODES[p.type === 'place' ? p.place : p.missingPlace]}).`;
			}
			return `Te falta algún cero para completar un grupo de 3 cifras. Cada grupo (millares y unidades) tiene exactamente 3 cifras.${guide}`;
		}
		case 'big-numbers:extra-zero': {
			if (p.type === 'place' || p.type === 'split') {
				return `Te sobra algún cero. Cuenta cuántas posiciones hay a la derecha de las ${BIG_PLACE_NAMES[p.type === 'place' ? p.place : p.missingPlace]} (${BIG_PLACE_CODES[p.type === 'place' ? p.place : p.missingPlace]}).`;
			}
			return `Te sobra algún cero. Revisa cuántos grupos de 3 cifras hay desde la derecha: Millones | Millares | Unidades.${guide}`;
		}
		case 'big-numbers:value-not-count':
			if (p.type === 'place') {
				return `Te pido solo la cifra de las ${BIG_PLACE_NAMES[p.place]} (${BIG_PLACE_CODES[p.place]}), no cuánto vale con ceros.`;
			}
			return 'Te pido solo la cifra, no su valor con ceros.';
		case 'big-numbers:wrong-place':
			if (p.type === 'place' && p.ask === 'value') {
				return p.place > 0
					? `Te pido cuánto vale esa cifra, no solo el dígito. Añade los ceros de los lugares a su derecha (${BIG_PLACE_CODES[p.place]}).`
					: `La cifra de las unidades (${BIG_PLACE_CODES[0]}) vale lo mismo que el propio dígito.`;
			}
			if (p.type === 'place') {
				return `Esa cifra está en otro lugar. Separa de 3 en 3 desde la derecha para encontrar las ${BIG_PLACE_NAMES[p.place]} (${BIG_PLACE_CODES[p.place]}).`;
			}
			return `Mira bien el valor de cada posición: U, D, C | UM, DM, CM | UMM, DMM, CMM.${guide}`;
		case 'big-numbers:swapped-groups':
			return `Has cambiado de sitio un grupo de 3 cifras. Escribe primero los millones, luego los millares y al final las unidades.${guide}`;
		case 'big-numbers:agreement':
			return `Fíjate en cómo se dice en español: ${AGREEMENT_RULE}`;
		case 'big-numbers:wrong-comparison':
			if (p.type === 'compare') {
				if (bigDigitsOf(p.a) !== bigDigitsOf(p.b)) {
					return `Primero cuenta cuántas cifras tiene cada número: el que tiene más cifras es mayor.`;
				}
				return 'Tienen las mismas cifras: compáralas de izquierda a derecha hasta encontrar la primera diferente.';
			}
			return 'Primero cuenta las cifras; si tienen las mismas, compara de izquierda a derecha.';
		case 'big-numbers:wrong-order':
			return p.type === 'order'
				? `Empieza por ${p.dir === 'asc' ? 'el número más pequeño' : 'el número más grande'}: primero cuenta las cifras y luego compara de izquierda a derecha.`
				: 'Primero cuenta las cifras y luego compara de izquierda a derecha.';
		case 'big-numbers:off-by-one':
			return 'Casi. Revisa bien la última cifra: te falta o te sobra uno.';
		default:
			if (p.type === 'name' || p.type === 'word') return `Lee el número por grupos de 3 cifras. ${AGREEMENT_RULE}`;
			if (p.type === 'compare') return 'Primero cuenta las cifras; si empatan, compara de izquierda a derecha.';
			if (p.type === 'order') {
				return p.dir === 'asc'
					? 'Ordena de menor a mayor: empieza por el que tenga menos cifras o la cifra más baja a la izquierda.'
					: 'Ordena de mayor a menor: empieza por el que tenga más cifras o la cifra más alta a la izquierda.';
			}
			if (p.type === 'place') {
				const unitText = bigPlaceCount(1, p.place);
				return `${unitText} ocupa el puesto ${BIG_PLACE_CODES[p.place]}. ${GROUPS_RULE}`;
			}
			return `Piensa en los tres grupos desde la derecha: Millones | Millares | Unidades.${guide}`;
	}
}

/** Grandes números (N8). Millions up to 999 999 999 with U+202F grouping. Answers are JSON strings. */
export const bigNumbers: Activity<BigNumberProblem, BigNumberDemo, null, string> = {
	id: 'big-numbers',
	mistakes: BIG_MISTAKES,
	initialWork: () => null,
	key: (p) => JSON.stringify(p),
	isCorrect: isCorrectBig,
	diagnose: (p, { answer }) => diagnoseBig(p, answer),
	hint: (p, mistake, support) => hintFor(p, mistake as BigMistake, support),
	worked: workedBig,
	demoNeedsDone: () => false,
	refuerzo(p) {
		if (p.type === 'compare') {
			return {
				kind: 'explore',
				text: `Mira ${formatBig(p.a)} y ${formatBig(p.b)} colocados por posiciones. Cuenta las cifras y compara desde la izquierda.`,
				widget: { type: 'compare', a: p.a, b: p.b }
			};
		}
		if (p.type === 'order') {
			const sorted = sortedOrder(p.nums, p.dir);
			return {
				kind: 'explore',
				text: `Aquí están agrupados de 3 en 3: ${sorted.map((x) => formatBig(x)).join(p.dir === 'asc' ? ' < ' : ' > ')}.`,
				widget: { type: 'grouping', nums: sorted }
			};
		}
		const n = numericTarget(p);
		const highlight = p.type === 'place' ? p.place : p.type === 'split' ? p.missingPlace : undefined;
		return {
			kind: 'explore',
			text: `${formatBig(n)} se coloca así en la tabla: ${periodBreakdown(n)}. Se lee «${bigNumberWord(n)}».`,
			widget: { type: 'table', n, highlight }
		};
	},
	checkInText: 'Lee cada pregunta con calma y separa las cifras de 3 en 3.'
};
