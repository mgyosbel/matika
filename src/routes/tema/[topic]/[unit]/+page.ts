import { error } from '@sveltejs/kit';
import { BUILT } from '$lib/content/built';
import { topicOf, unitInfo } from '$lib/curriculum/catalogue';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => Object.keys(BUILT).map((unit) => ({ topic: topicOf(unit)!.slug, unit }));

export const load: PageLoad = ({ params }) => {
	const info = unitInfo(params.unit);
	const topic = topicOf(params.unit);
	if (!info || !BUILT[info.id] || topic?.slug !== params.topic) error(404);
	return { info, topic };
};
