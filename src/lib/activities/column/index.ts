import { defineActivity } from '$lib/engine/view';
import { column } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const columnEntry = defineActivity(column, { Practice, Demo, CheckIn });
