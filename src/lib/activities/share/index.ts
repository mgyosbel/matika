import { defineActivity } from '$lib/engine/view';
import { share } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const shareEntry = defineActivity(share, { Practice, Demo, CheckIn });
