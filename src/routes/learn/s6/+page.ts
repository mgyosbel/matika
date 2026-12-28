import { redirect } from '@sveltejs/kit';
import { base } from '$app/paths';
import { lessonPath } from '$lib/curriculum/map';

// Old URL, kept so bookmarks and history keep working.
export const load = () => redirect(308, `${base}${lessonPath('s6', 's6-l1')}`);
