import { defineActivity } from '$lib/engine/view';
import { proportionality } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const proportionalityEntry = defineActivity(proportionality, { Practice, Demo, CheckIn });
