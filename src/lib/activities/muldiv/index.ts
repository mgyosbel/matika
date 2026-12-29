import { defineActivity } from '$lib/engine/view';
import { muldiv } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const muldivEntry = defineActivity(muldiv, { Practice, Demo, CheckIn });
