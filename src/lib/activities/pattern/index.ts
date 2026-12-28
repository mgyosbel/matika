import { defineActivity } from '$lib/engine/view';
import { pattern } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const patternEntry = defineActivity(pattern, { Practice, Demo, CheckIn });
