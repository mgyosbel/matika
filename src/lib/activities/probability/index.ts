import { defineActivity } from '$lib/engine/view';
import { probability } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const probabilityEntry = defineActivity(probability, { Practice, Demo, CheckIn });
