import { defineActivity } from '$lib/engine/view';
import { counting } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const countingEntry = defineActivity(counting, { Practice, Demo, CheckIn });
