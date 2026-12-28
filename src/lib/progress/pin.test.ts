import { describe, expect, it } from 'vitest';
import { checkPin, isValidPin, makePin } from './pin';

describe('PIN', () => {
	it('accepts exactly four digits', () => {
		expect(isValidPin('0427')).toBe(true);
		for (const bad of ['123', '12345', '12a4', '', ' 1234']) expect(isValidPin(bad)).toBe(false);
	});
	it('stores a salted hash, never the PIN itself', async () => {
		const stored = await makePin('1234', 'salt');
		expect(stored.salt).toBe('salt');
		expect(stored.hash).toMatch(/^[0-9a-f]{64}$/);
		expect(JSON.stringify(stored)).not.toContain('1234');
		expect((await makePin('1234', 'other')).hash).not.toBe(stored.hash);
	});
	it('checks a PIN against the stored hash', async () => {
		const stored = await makePin('1234');
		expect(stored.salt.length).toBeGreaterThan(8);
		expect(await checkPin('1234', stored)).toBe(true);
		expect(await checkPin('4321', stored)).toBe(false);
		expect(await checkPin('1234', { ...stored, salt: 'wrong-salt' })).toBe(false);
	});
});
