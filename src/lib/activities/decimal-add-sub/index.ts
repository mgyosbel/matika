import { defineActivity } from '$lib/engine/view';
import { decimalAddSub } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const decimalAddSubEntry = defineActivity(decimalAddSub, { Practice, Demo, CheckIn });
