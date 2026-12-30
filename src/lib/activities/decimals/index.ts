import { defineActivity } from '$lib/engine/view';
import { decimals } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const decimalsEntry = defineActivity(decimals, { Practice, Demo, CheckIn });
