import { defineActivity } from '$lib/engine/view';
import { measure } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const measureEntry = defineActivity(measure, { Practice, Demo, CheckIn });
