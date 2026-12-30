import { defineActivity } from '$lib/engine/view';
import { bigNumbers } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const bigNumbersEntry = defineActivity(bigNumbers, { Practice, Demo, CheckIn });
