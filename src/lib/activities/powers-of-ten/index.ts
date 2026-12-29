import { defineActivity } from '$lib/engine/view';
import { powersOfTen } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const powersOfTenEntry = defineActivity(powersOfTen, { Practice, Demo, CheckIn });
