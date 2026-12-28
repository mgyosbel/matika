import { isValidPin } from './pin';

/** The PIN screens of the Zona de mayores: choose a PIN, confirm it, or enter it. */
export type GateState = { screen: 'new' } | { screen: 'confirm'; first: string } | { screen: 'enter' } | { screen: 'open' };

/** `save`: a new PIN to hash and store. */
export type GateResult = { state: GateState; message?: string; save?: string };

/** One PIN submission. `matches` says whether `entered` matches the stored PIN (only read on the enter screen). */
export function submitPin(state: GateState, entered: string, matches: boolean): GateResult {
	if (!isValidPin(entered)) return { state, message: 'El PIN tiene 4 cifras.' };
	switch (state.screen) {
		case 'new':
			return { state: { screen: 'confirm', first: entered } };
		case 'confirm':
			return entered === state.first
				? { state: { screen: 'open' }, save: entered }
				: { state: { screen: 'new' }, message: 'Los PIN no coinciden. Vuelve a empezar.' };
		case 'enter':
			return matches ? { state: { screen: 'open' } } : { state, message: 'PIN incorrecto.' };
		default:
			return { state };
	}
}
