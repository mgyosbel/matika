import type { ActivityView } from '$lib/engine/view';
import type { ActivityId } from '.';
import SubtractionDemo from './subtraction/Demo.svelte';
import SubtractionPractice from './subtraction/Practice.svelte';
import PaperAnswer from '$lib/widgets/PaperAnswer.svelte';

/** The Widgets of every shipped Activity, by Activity id. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const VIEWS: Record<ActivityId, ActivityView<any, any, any>> = {
	subtraction: { Practice: SubtractionPractice, Demo: SubtractionDemo, CheckIn: PaperAnswer }
};
