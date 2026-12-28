import { defineActivity } from '$lib/engine/view';
import { ruler } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const rulerEntry = defineActivity(ruler, { Practice, Demo, CheckIn });
