import { defineActivity } from '$lib/engine/view';
import { solids } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const solidsEntry = defineActivity(solids, { Practice, Demo, CheckIn });
