import { defineActivity } from '$lib/engine/view';
import { subtraction10 } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const subtraction10Entry = defineActivity(subtraction10, { Practice, Demo, CheckIn });
