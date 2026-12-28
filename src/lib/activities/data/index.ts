import { defineActivity } from '$lib/engine/view';
import { data } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const dataEntry = defineActivity(data, { Practice, Demo, CheckIn });
