import { defineActivity } from '$lib/engine/view';
import { percentages } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const percentagesEntry = defineActivity(percentages, { Practice, Demo, CheckIn });
