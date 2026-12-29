import { defineActivity } from '$lib/engine/view';
import { divisibility } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const divisibilityEntry = defineActivity(divisibility, {
	Practice,
	Demo,
	CheckIn
});
