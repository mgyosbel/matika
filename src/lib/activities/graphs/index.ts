import { defineActivity } from '$lib/engine/view';
import { graphs } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const graphsEntry = defineActivity(graphs, { Practice, Demo, CheckIn });
