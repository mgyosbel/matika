import { describe, expect, it } from 'vitest';
import { nextNumber } from '$lib/engine/next-number.fixture';
import { defineUnit } from './unit';

const unit = () => ({ id: 'test', title: 'Prueba', lessons: [] });

describe('defineUnit', () => {
	it('leaves checkInText undefined when omitted', () => {
		const built = defineUnit({ activity: nextNumber, unit });
		expect(built.checkInText).toBeUndefined();
	});

	it('keeps checkInText when provided', () => {
		const built = defineUnit({ activity: nextNumber, unit, checkInText: 'Instrucción propia.' });
		expect(built.checkInText).toBe('Instrucción propia.');
	});
});
