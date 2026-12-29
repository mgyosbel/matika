import { defineActivity } from '$lib/engine/view';
import { sexagesimal } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const sexagesimalEntry = defineActivity(sexagesimal, { Practice, Demo, CheckIn });
