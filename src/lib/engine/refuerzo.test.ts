import { describe, expect, it } from 'vitest';
import { lessonStepAt } from './refuerzo';

describe('lessonStepAt', () => {
	it('is the runner index when no Refuerzo was inserted', () => {
		expect(lessonStepAt(4, [])).toBe(4);
	});
	it('maps a Refuerzo Step to the Practice Step it reinforces', () => {
		// Practice Step 3 failed twice → Refuerzo inserted at runner index 4.
		expect(lessonStepAt(4, [4])).toBe(3);
	});
	it('skips earlier Refuerzo Steps when counting', () => {
		expect(lessonStepAt(5, [4])).toBe(4);
		expect(lessonStepAt(8, [4, 7])).toBe(6);
		expect(lessonStepAt(7, [4, 7])).toBe(5);
	});
});
