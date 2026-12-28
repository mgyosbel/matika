import { defineActivity } from '$lib/engine/view';
import { to20 } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const to20Entry = defineActivity(to20, { Practice, Demo, CheckIn });
