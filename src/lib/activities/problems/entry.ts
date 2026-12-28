/**
 * The two answer boxes of a steps Step and the one Keypad that writes in them. Keys: digits, '⌫', 'next'
 * («Siguiente paso»: from step 1 to step 2) and 'mid' or 'ans' (a tap on a box). Two digits in step 1 move on.
 */
export type TwoEntry = { mid: string; ans: string; active: 'mid' | 'ans' };

export const EMPTY_ENTRY: TwoEntry = { mid: '', ans: '', active: 'mid' };

/** «Siguiente paso» is shown while step 1 has a number and the keys still write in it. */
export const canGoOn = (e: TwoEntry) => e.active === 'mid' && e.mid !== '';

export function entryKey(e: TwoEntry, k: string): TwoEntry {
	if (k === 'mid' || k === 'ans') return { ...e, active: k };
	if (k === 'next') return canGoOn(e) ? { ...e, active: 'ans' } : e;
	const at = e.active;
	if (k === '⌫') return { ...e, [at]: e[at].slice(0, -1) };
	if (e[at].length >= 2) return e;
	const next = { ...e, [at]: e[at] + k };
	return at === 'mid' && next.mid.length === 2 ? { ...next, active: 'ans' } : next;
}
