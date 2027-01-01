/** A signed step for the UI: "+2", "−1" (with a true minus sign). */
export const signed = (step: number) => `${step > 0 ? '+' : '−'}${Math.abs(step)}`;

/** A whole number in Spain's notation (ADR 0001): 5024, but 12\u202f345 with a narrow no-break space from five digits on. */
export const formatNumber = (n: number) => (Math.abs(n) < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'));

/** Addition or subtraction. */
export type Op = '+' | '-';

/** Applies `+` or `−` to two numbers. */
export const calc = (a: number, b: number, op: Op) => (op === '+' ? a + b : a - b);

/** The sign of an operation as written: «+», or a true minus sign «−». */
export const opSign = (op: Op) => (op === '+' ? '+' : '−');
