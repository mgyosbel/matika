import { describe, expect, it } from 'vitest';
import { EMPTY_ENTRY, entryKey, canGoOn, type TwoEntry } from './entry';

const typeAll = (keys: string[], from: TwoEntry = EMPTY_ENTRY) => keys.reduce(entryKey, from);

describe('two-step answer entry', () => {
	it('writes step 1 first, then moves on by itself after two digits', () => {
		const e = typeAll(['3', '7', '2', '9']);
		expect(e).toEqual({ mid: '37', ans: '29', active: 'ans' });
	});

	it('moves on from a one-digit step 1 with «Siguiente paso»', () => {
		let e = typeAll(['8']);
		expect(e.active).toBe('mid');
		expect(canGoOn(e)).toBe(true);
		e = typeAll(['next', '4', '5'], e);
		expect(e).toEqual({ mid: '8', ans: '45', active: 'ans' });
		expect(canGoOn(e)).toBe(false);
	});

	it('offers «Siguiente paso» only once step 1 has a number', () => {
		expect(canGoOn(EMPTY_ENTRY)).toBe(false);
		expect(entryKey(EMPTY_ENTRY, 'next')).toEqual(EMPTY_ENTRY);
	});

	it('goes back to step 1 by tapping its box, and erases there', () => {
		const e = typeAll(['3', '7', '2', 'mid', '⌫', '5']);
		expect(e).toEqual({ mid: '35', ans: '2', active: 'ans' });
	});

	it('keeps each box to two digits', () => {
		expect(typeAll(['next', '1', '2', '3'])).toEqual({ mid: '12', ans: '3', active: 'ans' });
		expect(typeAll(['1', 'next', '1', '2', '3']).ans).toBe('12');
	});
});
