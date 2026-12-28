import { defineActivity } from '$lib/engine/view';
import { round } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const roundEntry = defineActivity(round, { Practice, Demo, CheckIn });
