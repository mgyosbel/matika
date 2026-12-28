import { browser } from '$app/environment';
import { goto } from '$app/navigation';
import { base } from '$app/paths';
import { idbStore } from './idb-store';
import { setNarration } from '$lib/theme/narration';
import { setSounds } from '$lib/theme/sound';
import type { Learner } from './progress';
import type { ProgressStore } from './store';

let store: ProgressStore | undefined;

export function progressStore(): ProgressStore {
	if (!browser) throw new Error('progressStore is browser-only');
	return (store ??= idbStore());
}

// sessionStorage, so each time the app is opened on a shared tablet it asks who is playing.
const KEY = 'matika.learner';

export const currentLearnerId = (): string | null => (browser ? sessionStorage.getItem(KEY) : null);

/** Makes `learner` the one playing and applies their narration and sounds settings. */
export function setCurrentLearner(learner: Learner | null) {
	if (learner) sessionStorage.setItem(KEY, learner.id);
	else sessionStorage.removeItem(KEY);
	applyAudio(learner);
}

function applyAudio(learner: Learner | null | undefined) {
	setNarration(learner?.narration ?? true);
	setSounds(learner?.sounds ?? true);
}

/** The current Learner, or null after sending the app Home to pick one. */
export async function requireLearner(): Promise<string | null> {
	const id = currentLearnerId();
	if (!id) await goto(`${base}/`, { replaceState: true });
	return id;
}

/** After a reload, applies the current Learner's audio settings again. */
export async function restoreLearnerSettings() {
	const id = currentLearnerId();
	if (id) applyAudio((await progressStore().learners()).find((l) => l.id === id));
}

// The Zona de mayores stays open only until the app returns Home or reloads.
let parentZoneOpen = false;
export const isParentZoneOpen = () => parentZoneOpen;
export const setParentZoneOpen = (open: boolean) => void (parentZoneOpen = open);
