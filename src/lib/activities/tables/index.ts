import { defineActivity } from '$lib/engine/view';
import { tables } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const tablesEntry = defineActivity(tables, { Practice, Demo, CheckIn });
