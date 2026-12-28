import { describe, expect, it } from 'vitest';
import { adultChallenge } from './adult-check';

describe('adultChallenge', () => {
	it('asks a two-digit multiplication', () => {
		expect(adultChallenge(() => 0).question).toBe('10 × 10');
		expect(adultChallenge(() => 0.9999).question).toBe('99 × 99');
	});
	it('accepts only the right product', () => {
		const c = adultChallenge(() => 0.5); // 55 × 55
		expect(c.question).toBe('55 × 55');
		expect(c.accepts('3025')).toBe(true);
		expect(c.accepts(' 3025 ')).toBe(true);
		expect(c.accepts('3024')).toBe(false);
		expect(c.accepts('')).toBe(false);
	});
});
