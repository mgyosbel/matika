import { defineActivity } from '$lib/engine/view';
import { inverse } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const inverseEntry = defineActivity(inverse, { Practice, Demo, CheckIn });
