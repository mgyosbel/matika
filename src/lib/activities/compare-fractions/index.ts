import { defineActivity } from '$lib/engine/view';
import { compareFractionsActivity } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const compareFractionsEntry = defineActivity(compareFractionsActivity, { Practice, Demo, CheckIn });
