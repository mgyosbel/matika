import { defineActivity } from '$lib/engine/view';
import { equivalentFractionsActivity } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const equivalentFractionsEntry = defineActivity(equivalentFractionsActivity, {
	Practice,
	Demo,
	CheckIn
});
