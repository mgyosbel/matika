import { defineActivity } from '$lib/engine/view';
import { addition } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const additionEntry = defineActivity(addition, { Practice, Demo, CheckIn });
