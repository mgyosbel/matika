import { defineActivity } from '$lib/engine/view';
import { decimalMeasure } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const decimalMeasureEntry = defineActivity(decimalMeasure, { Practice, Demo, CheckIn });
