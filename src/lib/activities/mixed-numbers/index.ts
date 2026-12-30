import { defineActivity } from '$lib/engine/view';
import { mixedNumbers } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const mixedNumbersEntry = defineActivity(mixedNumbers, { Practice, Demo, CheckIn });
