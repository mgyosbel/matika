import {
	checkMarks,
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

const multi = (p: SubtractionProblem) => p.minuend >= 100;

/** The prompt for the next written mark on a Guided Step. */
export function guideFor(problem: SubtractionProblem, check: MarksCheck): string {
	if (!multi(problem)) {
		if (check === 'missing-cross') return '1. ¿Hay bastantes unidades arriba? Si no, tacha una decena.';
		if (check === 'missing-reduced') return '2. Escribe arriba cuántas decenas quedan.';
		return '3. Ahora resta, empezando por las unidades.';
	}
	if (check === 'missing-cross') return '1. Columna a columna, desde las unidades: si arriba hay menos, tacha la cifra de la izquierda.';
	if (check === 'missing-reduced') return '2. Escribe arriba, en pequeño, cuánto queda en cada cifra tachada.';
	return '3. Ahora resta, empezando por las unidades.';
}

const PLACES = ['unidades', 'decenas', 'centenas', 'millares'];
const THE = ['las unidades', 'las decenas', 'las centenas', 'los millares'];
const ONE = ['una unidad', 'una decena', 'una centena', 'un millar'];

export function workedExplanation(problem: SubtractionProblem): string {
	if (multi(problem)) return workedExplanationMulti(problem);
	const { minuend: m, subtrahend: s } = problem;
	const [mt, mu, st, su] = [Math.floor(m / 10), m % 10, Math.floor(s / 10), s % 10];
	return (
		`Mira: ${m} son ${mt} decenas y ${mu} unidades. Como ${mu} es menos que ${su}, rompemos una decena: ` +
		`quedan ${mt - 1} decenas y ${mu + 10} unidades. ` +
		`${mu + 10} − ${su} = ${mu + 10 - su}, y ${mt - 1} − ${st} = ${mt - 1 - st}. ¡Son ${m - s}!`
	);
}

function workedExplanationMulti({ minuend: m, subtrahend: s }: SubtractionProblem): string {
	const top = String(m).split('').reverse().map(Number);
	const bottom = String(s).split('').reverse().map(Number);
	const parts = top.map((d, i) => `${d} ${PLACES[i]}`).reverse();
	let text = `Mira: ${formatNumber(m)} son ${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}. `;
	let lent = 0;
	for (let i = 0; i < top.length; i++) {
		const t = top[i] - lent;
		const b = bottom[i] ?? 0;
		lent = 0;
		if (t < b) {
			lent = 1;
			text +=
				`En ${THE[i]}, ${t} es menos que ${b}: rompemos ${ONE[i + 1]}, ` +
				`así que ${THE[i + 1]} quedan en ${top[i + 1] - 1} y tenemos ${t + 10} ${PLACES[i]}. ` +
				`${t + 10} − ${b} = ${t + 10 - b}. `;
		} else if (i < String(s).length || t > 0) {
			text += `En ${THE[i]}, ${t} − ${b} = ${t - b}. `;
		}
	}
	return text + `¡Son ${formatNumber(m - s)}!`;
}

const marksOf = (p: SubtractionProblem, marks: RegroupingMarks) => checkMarks(p.minuend, p.subtrahend, marks);

/** Column subtraction with Regrouping (S6, S7a). Written work is the Regrouping marks. */
export const subtraction: Activity<SubtractionProblem, SubtractionDemo, RegroupingMarks> = {
	id: 'subtraction',
	mistakes: Object.keys(HINTS),
	initialWork: () => ({ crossed: [], reduced: {} }),
	key: (p) => `${p.minuend}-${p.subtrahend}`,
	isCorrect: (p, answer) => answer === p.minuend - p.subtrahend,
	diagnose(p, { answer, support, work }) {
		if (support === 'independent' && marksOf(p, work) === 'wrong-reduced') return 'wrong-reduced';
		const d = diagnoseSubtraction(p.minuend, p.subtrahend, answer);
		return d === 'correct' ? 'unknown' : d;
	},
	hint: (p, mistake) => (multi(p) ? HINTS_MULTI : HINTS)[mistake as keyof typeof HINTS] ?? HINTS.unknown,
	worked: workedExplanation,
	prompt(p, { support, work }) {
		const check = marksOf(p, work);
		if (support !== 'guided' || check === 'ok') return null;
		return (multi(p) ? MARK_PROMPTS_MULTI : MARK_PROMPTS)[check];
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
