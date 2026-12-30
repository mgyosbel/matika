import { defineActivity } from '$lib/engine/view';
import { fractions } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const fractionsEntry = defineActivity(fractions, { Practice, Demo, CheckIn });
