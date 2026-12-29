import { defineActivity } from '$lib/engine/view';
import { combined } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const combinedEntry = defineActivity(combined, { Practice, Demo, CheckIn });
