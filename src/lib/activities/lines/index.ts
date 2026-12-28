import { defineActivity } from '$lib/engine/view';
import { lines } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const linesEntry = defineActivity(lines, { Practice, Demo, CheckIn });
