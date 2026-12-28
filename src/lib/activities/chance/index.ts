import { defineActivity } from '$lib/engine/view';
import { chance } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const chanceEntry = defineActivity(chance, { Practice, Demo, CheckIn });
