import type { Activity, Answer, AnyActivity, Unit } from '$lib/engine/types';

/** A built Unit: the Activity its Steps use, its Lessons and its Reto if it has one. */
export type BuiltUnit = {
	activity: AnyActivity;
	unit: (seed?: number) => Unit;
	checkIn?: (seed?: number) => unknown[];
	/** Overrides the Activity's Reto instruction when a Unit's Reto asks different kinds of problems. */
	checkInText?: string;
};

/** Declares a Unit's content against its Activity, so its Steps and Check-in problems are type-checked. */
export const defineUnit = <P, D, W, A extends Answer>(built: {
	activity: Activity<P, D, W, A>;
	unit: (seed?: number) => Unit<P, D>;
	checkIn?: (seed?: number) => P[];
	checkInText?: string;
}): BuiltUnit => built;
