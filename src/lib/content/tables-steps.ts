import type { TablesDemo, TablesStep } from '$lib/activities/tables/activity';
import type { Support } from '$lib/engine/types';
import type { Plan, ProductAsk, TablesProblem } from '$lib/math/tables';

/** The Step builders and Step texts the tables Units share. */
export const step = (text: string, support: Support, problem: TablesProblem): TablesStep => ({ kind: 'practice', text, support, problem });
export const explore = (text: string, widget?: TablesDemo): TablesStep => ({ kind: 'explore', text, widget });
export const rows = (r: number, c: number, caption?: string, split?: number): TablesDemo => ({
	picture: split ? { rows: r, cols: c, counts: true, split } : { rows: r, cols: c, counts: true },
	caption
});

/** From X3 on, a turned product says it may be turned; X2's says only «Multiplica.». */
export const PRODUCT_TEXT: Record<ProductAsk, Record<Support, string>> = {
	skip: {
		guided: 'Cuenta de tantos en tantos como hay en cada grupo.',
		independent: 'Cuenta los grupos de tantos en tantos.',
		paper: 'Cuéntalo en tu cuaderno.'
	},
	times: { guided: 'Cuenta de tantos en tantos.', independent: 'Multiplica.', paper: 'Escribe la multiplicación en tu cuaderno.' },
	turned: {
		guided: 'El orden no cambia el resultado.',
		independent: 'Multiplica. Puedes darle la vuelta.',
		paper: 'Escribe la multiplicación en tu cuaderno.'
	},
	word: { guided: 'Lee el problema. ¿Cuántos grupos hay y cuántos en cada uno?', independent: 'Lee el problema.', paper: 'Resuélvelo en tu cuaderno.' },
	table: { guided: 'Escribe la tabla.', independent: 'Escribe la tabla.', paper: 'Escribe la tabla en tu cuaderno.' },
	known: {
		guided: 'Dale la vuelta y usa una tabla que ya sabes.',
		independent: 'Multiplica. Puedes darle la vuelta.',
		paper: 'Escribe la multiplicación girada en tu cuaderno.'
	}
};
export const PATTERN_TEXT: Record<Support, string> = {
	guided: 'Mira en qué acaba cada número.',
	independent: 'Elige el número.',
	paper: 'Escribe la tabla en tu cuaderno.'
};
export const TURN_TEXT: Record<Support, string> = {
	guided: 'Busca los mismos números en otro orden.',
	independent: 'Elige la operación.',
	paper: 'Escríbelo en tu cuaderno.'
};
export const MISSING_TEXT: Record<Support, string> = {
	guided: 'Cuenta de tantos en tantos hasta llegar al resultado.',
	independent: 'Busca el número que falta.',
	paper: 'Resuélvelo en tu cuaderno.'
};
export const STRATEGY_TEXT: Record<Plan, Record<Support, string>> = {
	'4-double': { guided: 'Usa el doble del doble.', independent: 'Multiplica. Puedes doblar dos veces.', paper: 'Escribe los dos dobles en tu cuaderno.' },
	'6-double': {
		guided: 'Usa el doble de la tabla del 3.',
		independent: 'Multiplica. Puedes usar el doble de la tabla del 3.',
		paper: 'Escribe los pasos en tu cuaderno.'
	},
	'6-five': {
		guided: 'Usa la tabla del 5 y añade uno más en cada grupo.',
		independent: 'Multiplica. Puedes usar la tabla del 5.',
		paper: 'Escribe los pasos en tu cuaderno.'
	},
	'7-five': {
		guided: 'Usa la tabla del 5 y la del 2, y súmalas.',
		independent: 'Multiplica. Puedes usar la tabla del 5 y la del 2.',
		paper: 'Escribe los pasos en tu cuaderno.'
	},
	'8-double': { guided: 'Dobla tres veces.', independent: 'Multiplica. Puedes doblar tres veces.', paper: 'Escribe los tres dobles en tu cuaderno.' },
	'9-ten': {
		guided: 'Usa la tabla del 10 y quita 1 de cada grupo.',
		independent: 'Multiplica. Puedes usar la tabla del 10.',
		paper: 'Escribe los pasos en tu cuaderno.'
	}
};
/** The ×9 pattern: X2's guided pattern text points at the endings, which says nothing for the 9. */
export const NINE_PATTERN_TEXT: Record<Support, string> = {
	guided: 'Suma las cifras de cada número: en la tabla del 9 suman 9.',
	independent: 'Elige el número.',
	paper: 'Escribe la tabla del 9 en tu cuaderno.'
};
