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
	skip: { guided: 'Cuenta de tantos en tantos como hay en cada grupo.', independent: 'Cuenta los grupos de tantos en tantos.', paper: 'Cuéntalo en tu cuaderno.' },
	times: { guided: 'Cuenta de tantos en tantos.', independent: 'Multiplica.', paper: 'Escribe la multiplicación en tu cuaderno.' },
	turned: { guided: 'El orden no cambia el resultado.', independent: 'Multiplica. Puedes darle la vuelta.', paper: 'Escribe la multiplicación en tu cuaderno.' },
	word: { guided: 'Lee el problema. ¿Cuántos grupos hay y cuántos en cada uno?', independent: 'Lee el problema.', paper: 'Resuélvelo en tu cuaderno.' },
	table: { guided: 'Escribe la tabla.', independent: 'Escribe la tabla.', paper: 'Escribe la tabla en tu cuaderno.' }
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
	'6-double': { guided: 'Usa el doble de la tabla del 3.', independent: 'Multiplica. Puedes usar el doble de la tabla del 3.', paper: 'Escribe los pasos en tu cuaderno.' },
	'6-five': { guided: 'Usa la tabla del 5 y añade uno más en cada grupo.', independent: 'Multiplica. Puedes usar la tabla del 5.', paper: 'Escribe los pasos en tu cuaderno.' }
};
