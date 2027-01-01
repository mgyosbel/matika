import { expect } from 'vitest';

/**
 * Asserts that no text matches any of the patterns. One `expect` per pattern
 * instead of one per text: content tests check tens of thousands of texts, and
 * per-text `expect` calls dominate their run time. A failure lists every
 * offending text.
 */
export function expectNoMatch(texts: Iterable<string>, ...patterns: RegExp[]): void {
	const unique = [...new Set(texts)];
	for (const re of patterns)
		expect(
			unique.filter((t) => re.test(t)),
			String(re)
		).toEqual([]);
}
