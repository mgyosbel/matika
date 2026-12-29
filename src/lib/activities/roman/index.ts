import { defineActivity } from '$lib/engine/view';
import { roman } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const romanEntry = defineActivity(roman, { Practice, Demo, CheckIn });
