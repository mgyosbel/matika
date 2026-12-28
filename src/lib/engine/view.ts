import type { Component } from 'svelte';
import type { Support } from './types';

/** The Widgets of one Activity, matched to it by id: the browser half of an Activity. */
export type ActivityView<P, D, W> = {
	/** The answer Widget on a Practice Step, Paper Steps included. */
	Practice: Component<
		{ problem: P; support: Support; answer?: number | null; work?: W; reveal: boolean; locked: boolean },
		object,
		'answer' | 'work'
	>;
	/** The demo Widget on an Explore Step; calls ondone once played through. */
	Demo: Component<{ widget: D; ondone: () => void }>;
	/** The answer-only Widget on a Check-in. */
	CheckIn: Component<{ problem: P; answer?: number | null }, object, 'answer'>;
};
