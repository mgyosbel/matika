import { redirect } from '@sveltejs/kit';
import { base } from '$app/paths';
import { unitPath } from '$lib/curriculum/map';

// Old URL, kept so bookmarks and history keep working.
export const load = () => redirect(308, `${base}${unitPath('s7a')}`);
