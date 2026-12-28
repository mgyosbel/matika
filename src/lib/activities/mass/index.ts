import { defineActivity } from '$lib/engine/view';
import { mass } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const massEntry = defineActivity(mass, { Practice, Demo, CheckIn });
