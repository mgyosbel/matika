import { browser } from '$app/environment';
import { goto } from '$app/navigation';
import { base } from '$app/paths';
import { idbStore } from './idb-store';
import type { ProgressStore } from './store';

let store: ProgressStore | undefined;

export function progressStore(): ProgressStore {
	if (!browser) throw new Error('progressStore is browser-only');
	return (store ??= idbStore());
}

// sessionStorage, so each time the app is opened on a shared tablet it asks who is playing.
const KEY = 'matika.learner';

export const currentLearnerId = (): string | null => (browser ? sessionStorage.getItem(KEY) : null);

export function setCurrentLearner(id: string | null) {
	if (id) sessionStorage.setItem(KEY, id);
	else sessionStorage.removeItem(KEY);
}

/** The current Learner, or null after sending the app Home to pick one. */
export async function requireLearner(): Promise<string | null> {
	const id = currentLearnerId();
	if (!id) await goto(`${base}/`, { replaceState: true });
	return id;
}
