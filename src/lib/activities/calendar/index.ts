import { defineActivity } from '$lib/engine/view';
import { calendar } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const calendarEntry = defineActivity(calendar, { Practice, Demo, CheckIn });
