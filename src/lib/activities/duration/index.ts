import { defineActivity } from '$lib/engine/view';
import { duration } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const durationEntry = defineActivity(duration, { Practice, Demo, CheckIn });
