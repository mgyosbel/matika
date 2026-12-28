import {
	checkMarks,
	lendingZeros,
	diagnoseSubtraction,
	formatNumber,
	type MarksCheck,
	type RegroupingMarks,
	type SubtractionProblem
} from '$lib/math/subtraction';
import type { Activity, Step } from '$lib/engine/types';

/** Demo Widgets: base-10 blocks to play with, or the column method animated. */
export type SubtractionDemo = ({ type: 'blocks' } & SubtractionProblem) | ({ type: 'column-demo' } & SubtractionProblem);

export type SubtractionStep = Step<SubtractionProblem, SubtractionDemo>;

/** Hints for Chained regrouping across zeros (S7b). */
const ZERO_HINTS = {
	'subtraction:skipped-hundred':
		'Los ceros no tienen nada que prestar, así que hay que romper la primera cifra que no sea 0. ¿La has tachado? Arriba queda una menos.',
	'subtraction:ten-not-nine':
		'Un 0 que recibe diez y presta uno se queda en 9, no en 10. Revisa esa columna.'
} as const;

const HINTS = {
	'smaller-from-larger':
		'¡Cuidado! Arriba hay menos unidades que abajo. No vale darle la vuelta: rompe una decena tachándola.',
	'forgot-to-reduce':
		'Has usado 10 unidades más… ¿de dónde salieron? Tacha la decena que rompiste: arriba queda una menos.',
	'wrong-reduced': 'Mira el número pequeño que escribiste arriba. Si rompes una decena, ¿cuántas quedan?',
	'wrong-column': 'Has tachado una cifra que no tocaba. Se rompe la decena, justo a la izquierda de las unidades.',
	unknown: 'Empieza por las unidades. ¿Hay bastantes arriba para quitar las de abajo?'
} as const;

/** Hints for 3–4 digits, where the Regrouping can be in any column. */
const HINTS_MULTI: Record<keyof typeof HINTS, string> = {
	'smaller-from-larger':
		'¡Cuidado! En alguna columna hay menos arriba que abajo. No vale darle la vuelta: rompe una de la columna de su izquierda.',
	'forgot-to-reduce':
		'Has sumado diez en una columna… ¿de dónde salieron? Tacha la cifra de su izquierda: arriba queda una menos.',
	'wrong-column':
		'Has rebajado una cifra que no tocaba. Al romper, se rebaja la cifra justo a la izquierda de la columna que lo necesita.',
	'wrong-reduced':
		'Mira los números pequeños de arriba. Si rompes una, ¿cuántas quedan? Escribe solo esa cifra.',
	unknown: 'Ve columna a columna, empezando por las unidades. ¿Hay bastantes arriba para quitar las de abajo?'
};

const MARK_PROMPTS = {
	'missing-cross': 'Primero, ¿hay bastantes unidades? Si no, tacha la decena: toca o raya la cifra.',
	'wrong-cross': 'Esa cifra no hace falta romperla. Tócala otra vez para quitar la raya.',
	'missing-reduced': 'Ahora escribe arriba, en pequeño, cuántas decenas quedan.',
	'wrong-reduced': 'Revisa el número pequeño: si quitas una decena, ¿cuántas quedan?'
} as const;

const MARK_PROMPTS_MULTI: Record<keyof typeof MARK_PROMPTS, string> = {
	'missing-cross':
		'Mira cada columna, empezando por las unidades. Si arriba hay menos que abajo, tacha la cifra de su izquierda.',
	'wrong-cross': 'Esa cifra no hace falta romperla. Tócala otra vez para quitar la raya.',
	'missing-reduced': 'Ahora escribe arriba, en pequeño, cuánto queda en la cifra tachada.',
	'wrong-reduced':
		'Revisa los números pequeños: si quitas una, ¿cuántas quedan? Escribe solo esa cifra.'
};

/** Mark prompts when a 0 must lend (Chained regrouping). Only the single reduced digit is written: 9. */
const MARK_PROMPTS_ZERO: Record<keyof typeof MARK_PROMPTS, string> = {
	'missing-cross':
		'Si a la izquierda hay un 0, no tiene nada que prestar: tacha también la cifra siguiente, hasta llegar a una que no sea 0.',
	'wrong-cross': MARK_PROMPTS_MULTI['wrong-cross'],
	'missing-reduced': 'Ahora escribe arriba cuánto queda en cada cifra tachada. Un 0 que presta se queda en 9.',
	'wrong-reduced': 'Revisa los números pequeños. Un 0 recibe diez y presta uno: se queda en 9. Escribe solo una cifra.'
};

const multi = (p: SubtractionProblem) => p.minuend >= 100;

/** A 0 must lend: Chained regrouping. */
const crossesZero = ({ minuend, subtrahend }: SubtractionProblem) => lendingZeros(minuend, subtrahend).size > 0;

const markPrompts = (p: SubtractionProblem) =>
	crossesZero(p) ? MARK_PROMPTS_ZERO : multi(p) ? MARK_PROMPTS_MULTI : MARK_PROMPTS;

/** The prompt for the next written mark on a Guided Step. */
export function guideFor(problem: SubtractionProblem, check: MarksCheck): string {
	if (!multi(problem)) {
		if (check === 'missing-cross') return '1. ¿Hay bastantes unidades arriba? Si no, tacha una decena.';
		if (check === 'missing-reduced') return '2. Escribe arriba cuántas decenas quedan.';
		return '3. Ahora resta, empezando por las unidades.';
	}
	if (check === 'missing-cross' && crossesZero(problem))
		return '1. Si arriba hay menos, tacha la cifra de la izquierda. Si es un 0, tacha también la siguiente.';
	if (check === 'missing-cross') return '1. Columna a columna, desde las unidades: si arriba hay menos, tacha la cifra de la izquierda.';
	if (check === 'missing-reduced') return '2. Escribe arriba, en pequeño, cuánto queda en cada cifra tachada.';
	return '3. Ahora resta, empezando por las unidades.';
}

// Column subtraction names the thousands column «millares», as on paper; place value (N5) says «unidades de millar».
const PLACE_NAMES = ['unidades', 'decenas', 'centenas', 'millares'];
const PLACE_NAME = ['unidad', 'decena', 'centena', 'millar'];
const placeCount = (x: number, i: number) => `${x} ${(x === 1 ? PLACE_NAME : PLACE_NAMES)[i]}`;
const THE = ['las unidades', 'las decenas', 'las centenas', 'los millares'];
const ONE = ['una unidad', 'una decena', 'una centena', 'un millar'];

export function workedExplanation(problem: SubtractionProblem): string {
	if (multi(problem)) return workedExplanationMulti(problem);
	const { minuend: m, subtrahend: s } = problem;
	const [mt, mu, st, su] = [Math.floor(m / 10), m % 10, Math.floor(s / 10), s % 10];
	return (
		`Mira: ${m} son ${placeCount(mt, 1)} y ${placeCount(mu, 0)}. Como ${mu} es menos que ${su}, rompemos una decena: ` +
		`${mt - 1 === 1 ? 'queda' : 'quedan'} ${placeCount(mt - 1, 1)} y ${mu + 10} unidades. ` +
		`${mu + 10} − ${su} = ${mu + 10 - su}, y ${mt - 1} − ${st} = ${mt - 1 - st}. ¡Son ${m - s}!`
	);
}

function workedExplanationMulti({ minuend: m, subtrahend: s }: SubtractionProblem): string {
	const top = String(m).split('').reverse().map(Number);
	const bottom = String(s).split('').reverse().map(Number);
	const parts = top.map((d, i) => placeCount(d, i)).reverse();
	let text = `Mira: ${formatNumber(m)} son ${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}. `;
	const cur = [...top];
	for (let i = 0; i < top.length; i++) {
		const t = cur[i];
		const b = bottom[i] ?? 0;
		if (t < b && cur[i + 1] > 0) {
			cur[i + 1] -= 1;
			text +=
				`En ${THE[i]}, ${t} es menos que ${b}: rompemos ${ONE[i + 1]}, ` +
				`así que ${THE[i + 1]} quedan en ${cur[i + 1]} y tenemos ${t + 10} ${PLACE_NAMES[i]}. ` +
				`${t + 10} − ${b} = ${t + 10 - b}. `;
		} else if (t < b) {
			// Chained regrouping: break the first non-zero digit, then each 0 receives ten and lends one (it stays 9).
			let k = i + 1;
			while (cur[k] === 0) k++;
			const zeros = THE.slice(i + 1, k).join(' y en ');
			text += `En ${THE[i]}, ${t} es menos que ${b}, pero en ${zeros} hay 0. `;
			for (let j = k; j > i; j--) {
				cur[j] -= 1;
				text += `Rompemos ${ONE[j]}: ${THE[j]} quedan en ${cur[j]} y tenemos ${j - 1 === i ? t + 10 : 10} ${PLACE_NAMES[j - 1]}. `;
				if (j - 1 > i) cur[j - 1] += 10;
			}
			text += `${t + 10} − ${b} = ${t + 10 - b}. `;
		} else if (i < String(s).length || t > 0) {
			text += `En ${THE[i]}, ${t} − ${b} = ${t - b}. `;
		}
	}
	return text + `¡Son ${formatNumber(m - s)}!`;
}

const marksOf = (p: SubtractionProblem, marks: RegroupingMarks) => checkMarks(p.minuend, p.subtrahend, marks);

/** Column subtraction with Regrouping (S6, S7a, S7b). Written work is the Regrouping marks. */
export const subtraction: Activity<SubtractionProblem, SubtractionDemo, RegroupingMarks> = {
	id: 'subtraction',
	mistakes: [...Object.keys(HINTS), ...Object.keys(ZERO_HINTS)],
	initialWork: () => ({ crossed: [], reduced: {} }),
	key: (p) => `${p.minuend}-${p.subtrahend}`,
	isCorrect: (p, answer) => answer === p.minuend - p.subtrahend,
	diagnose(p, { answer, support, work }) {
		if (support === 'independent' && marksOf(p, work) === 'wrong-reduced') return 'wrong-reduced';
		const d = diagnoseSubtraction(p.minuend, p.subtrahend, answer);
		return d === 'correct' ? 'unknown' : d;
	},
	hint: (p, mistake) =>
		ZERO_HINTS[mistake as keyof typeof ZERO_HINTS] ??
		(multi(p) ? HINTS_MULTI : HINTS)[mistake as keyof typeof HINTS] ??
		HINTS.unknown,
	worked: workedExplanation,
	prompt(p, { support, work }) {
		const check = marksOf(p, work);
		if (support !== 'guided' || check === 'ok') return null;
		return markPrompts(p)[check];
	},
	guide: (p, { support, work }) => (support === 'guided' ? guideFor(p, marksOf(p, work)) : null),
	demoNeedsDone: (w) => w.type === 'blocks',
	refuerzo: ({ minuend, subtrahend }) =>
		minuend < 1000
			? {
					kind: 'explore',
					text: `Vamos a verlo con cubitos. Tenemos ${minuend} y quitamos ${subtrahend}.`,
					widget: { type: 'blocks', minuend, subtrahend }
				}
			: null,
	checkInText: 'Resuelve la resta en tu cuaderno y escribe el resultado.'
};
