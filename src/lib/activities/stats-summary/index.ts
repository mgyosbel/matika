import { defineActivity } from '$lib/engine/view';
import { statsSummary } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const statsSummaryEntry = defineActivity(statsSummary, { Practice, Demo, CheckIn });
