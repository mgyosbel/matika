import { defineActivity } from '$lib/engine/view';
import { compare } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const compareEntry = defineActivity(compare, { Practice, Demo, CheckIn });
