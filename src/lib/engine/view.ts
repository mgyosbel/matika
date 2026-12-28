import type { Component } from 'svelte';
import type { Activity, Answer, Support } from './types';

/** The Widgets of one Activity, matched to it by id: the browser half of an Activity. */
export type ActivityView<P, D, W, A extends Answer = number> = {
	/** The answer Widget on a Practice Step, Paper Steps included. */
	Practice: Component<
		{ problem: P; support: Support; answer?: A | null; work?: W; reveal: boolean; locked: boolean },
		object,
		'answer' | 'work'
	>;
	/** The demo Widget on an Explore Step; calls ondone once played through. */
	Demo: Component<{ widget: D; ondone: () => void }>;
	/** The answer-only Widget on a Check-in. */
	CheckIn: Component<{ problem: P; answer?: A | null }, object, 'answer'>;
};

/** An Activity with its view. */
export type ActivityEntry<P, D, W, A extends Answer = number> = { activity: Activity<P, D, W, A>; view: ActivityView<P, D, W, A> };

/**
 * Pairs an Activity with its view. The view's types come from the Activity alone (NoInfer),
 * so Widgets that disagree with the Activity fail `pnpm check`.
 */
export const defineActivity = <P, D, W, A extends Answer = number>(
	activity: Activity<P, D, W, A>,
	view: ActivityView<NoInfer<P>, NoInfer<D>, NoInfer<W>, NoInfer<A>>
): ActivityEntry<P, D, W, A> => ({ activity, view });
