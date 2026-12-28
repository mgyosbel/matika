import { describe, expect, it } from 'vitest';
import { submitPin } from './pin-gate';

describe('submitPin', () => {
	it('rejects anything but four digits, staying on the same screen', () => {
		expect(submitPin({ screen: 'new' }, '12', false)).toEqual({ state: { screen: 'new' }, message: 'El PIN tiene 4 cifras.' });
		expect(submitPin({ screen: 'enter' }, 'abcd', true)).toMatchObject({ state: { screen: 'enter' } });
	});
	it('asks for a new PIN twice before saving it', () => {
		const first = submitPin({ screen: 'new' }, '1234', false);
		expect(first).toEqual({ state: { screen: 'confirm', first: '1234' } });
		expect(submitPin(first.state, '1234', false)).toEqual({ state: { screen: 'open' }, save: '1234' });
	});
	it('starts over when the confirmation does not match', () => {
		expect(submitPin({ screen: 'confirm', first: '1234' }, '4321', false)).toEqual({
			state: { screen: 'new' },
			message: 'Los PIN no coinciden. Vuelve a empezar.'
		});
	});
	it('opens on the right PIN and stays shut on a wrong one', () => {
		expect(submitPin({ screen: 'enter' }, '1234', true)).toEqual({ state: { screen: 'open' } });
		expect(submitPin({ screen: 'enter' }, '1234', false)).toEqual({ state: { screen: 'enter' }, message: 'PIN incorrecto.' });
	});
});
