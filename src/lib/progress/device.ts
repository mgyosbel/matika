import { browser } from '$app/environment';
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
