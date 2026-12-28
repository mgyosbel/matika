import type { Component } from 'svelte';
import type { Activity, Support } from './types';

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

/** An Activity with its view. */
export type ActivityEntry<P, D, W> = { activity: Activity<P, D, W>; view: ActivityView<P, D, W> };

/**
 * Pairs an Activity with its view. The view's types come from the Activity alone (NoInfer),
 * so Widgets that disagree with the Activity fail `pnpm check`.
 */
export const defineActivity = <P, D, W>(
	activity: Activity<P, D, W>,
	view: ActivityView<NoInfer<P>, NoInfer<D>, NoInfer<W>>
): ActivityEntry<P, D, W> => ({ activity, view });
