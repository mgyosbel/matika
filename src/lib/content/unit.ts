import type { Activity, AnyActivity, Unit } from '$lib/engine/types';

/** A built Unit: the Activity its Steps use, its Lessons, its Reto if it has one, and whether it records progress yet. */
export type BuiltUnit = {
	activity: AnyActivity;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	unit: (seed?: number) => Unit<any, any>;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	checkIn?: (seed?: number) => any[];
	tracked: boolean;
};

/** Declares a Unit's content against its Activity, so its Steps and Check-in problems are type-checked. */
export const defineUnit = <P, D, W>(built: {
	activity: Activity<P, D, W>;
	unit: (seed?: number) => Unit<P, D>;
	checkIn?: (seed?: number) => P[];
	tracked: boolean;
}): BuiltUnit => built;
