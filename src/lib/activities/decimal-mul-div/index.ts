import { defineActivity } from '$lib/engine/view';
import { decimalMulDiv } from './activity';
import CheckIn from './CheckIn.svelte';
import Demo from './Demo.svelte';
import Practice from './Practice.svelte';

export const decimalMulDivEntry = defineActivity(decimalMulDiv, { Practice, Demo, CheckIn });
