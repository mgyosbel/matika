import { redirect } from '@sveltejs/kit';
import { base } from '$app/paths';
import { unitPath } from '$lib/curriculum/map';

// Short URL named in issue #8.
export const load = () => redirect(308, `${base}${unitPath('s7b')}`);
