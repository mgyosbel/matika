import { defineActivity } from '$lib/engine/view';
import { grid } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const gridEntry = defineActivity(grid, { Practice, Demo, CheckIn });
