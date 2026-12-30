import { defineActivity } from '$lib/engine/view';
import { compareDecimals } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const compareDecimalsEntry = defineActivity(compareDecimals, { Practice, Demo, CheckIn });
