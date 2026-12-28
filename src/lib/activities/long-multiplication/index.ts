import { defineActivity } from '$lib/engine/view';
import { longMultiplication } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const longMultiplicationEntry = defineActivity(longMultiplication, { Practice, Demo, CheckIn });
