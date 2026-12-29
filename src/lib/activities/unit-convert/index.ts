import { defineActivity } from '$lib/engine/view';
import { unitConvert } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const unitConvertEntry = defineActivity(unitConvert, { Practice, Demo, CheckIn });
