import { error } from '@sveltejs/kit';
import { TOPICS, topicBySlug } from '$lib/curriculum/catalogue';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => TOPICS.map((t) => ({ topic: t.slug }));

export const load: PageLoad = ({ params }) => {
	const topic = topicBySlug(params.topic);
	if (!topic) error(404);
	return { topic };
};
