import { defineActivity } from '$lib/engine/view';
import { mental } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const mentalEntry = defineActivity(mental, { Practice, Demo, CheckIn });
