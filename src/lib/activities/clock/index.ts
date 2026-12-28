import { defineActivity } from '$lib/engine/view';
import { clock } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const clockEntry = defineActivity(clock, { Practice, Demo, CheckIn });
