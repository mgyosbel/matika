import { defineActivity } from '$lib/engine/view';
import { longDivision } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const longDivisionEntry = defineActivity(longDivision, { Practice, Demo, CheckIn });
