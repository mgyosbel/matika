import { generateRegroupingSubtraction, type SubtractionProblem } from '$lib/math/subtraction';
import type { Step, Support, Unit } from '$lib/engine/types';

const TEXT: Record<Support, string> = {
	guided: 'Hazlo tú, paso a paso.',
	independent: 'Resta tú solo. Tacha y apunta si lo necesitas.',
	paper: 'Copia la resta en tu cuaderno, en columna, y resuélvela allí. Luego escribe el resultado.'
};

const practice = (seed: number, support: Support): Step => ({
	kind: 'practice',
	text: TEXT[support],
	support,
	problem: generateRegroupingSubtraction(seed)
});

/** Unit S6 · Restas llevando. Support fades from demo → guided → independent → paper. */
export function unitS6(seed = Date.now()): Unit {
	return {
		id: 's6',
		title: 'Restas llevando',
		lessons: [
			{
				id: 's6-l1',
				title: 'Romper una decena',
				steps: [
					{
						kind: 'explore',
						text: 'Tenemos 42 cubitos: 4 decenas y 2 unidades. Queremos quitar 17. Empieza por las unidades.',
						widget: { type: 'blocks', minuend: 42, subtrahend: 17 }
					},
					{
						kind: 'explore',
						text: 'Otra vez: tenemos 53 y quitamos 26.',
						widget: { type: 'blocks', minuend: 53, subtrahend: 26 }
					},
					{
						kind: 'explore',
						text: 'En el cuaderno lo apuntamos así: tachamos la decena y escribimos arriba cuántas quedan. Mira.',
						widget: { type: 'column-demo', minuend: 42, subtrahend: 17 }
					},
					{
						kind: 'practice',
						text: 'Ahora tú. Toca o raya el 5 para tachar la decena.',
						support: 'guided',
						problem: { minuend: 52, subtrahend: 27 }
					},
					practice(seed + 1, 'guided'),
					practice(seed + 2, 'independent'),
					practice(seed + 3, 'independent'),
					practice(seed + 4, 'independent'),
					practice(seed + 5, 'paper'),
					practice(seed + 6, 'paper')
				]
			}
		]
	};
}

export const CHECK_IN_SIZE = 8;
const MAX_TRIES = 200;

/**
 * Fresh problems for the S6 Unit Check-in (UI: Reto): answer only, no repeats while
 * enough distinct problems exist. Gives up after a bounded number of tries and fills
 * the rest with repeats, so it always terminates.
 */
export function checkInS6(
	seed = Date.now(),
	generate: (seed: number) => SubtractionProblem = generateRegroupingSubtraction
): SubtractionProblem[] {
	const out: SubtractionProblem[] = [];
	for (let i = 0; out.length < CHECK_IN_SIZE && i < MAX_TRIES; i++) {
		const p = generate(seed + i);
		if (!out.some((q) => q.minuend === p.minuend && q.subtrahend === p.subtrahend)) out.push(p);
	}
	for (let i = 0; out.length < CHECK_IN_SIZE; i++) out.push(out.length ? out[i % out.length] : generate(seed + i));
	return out;
}
