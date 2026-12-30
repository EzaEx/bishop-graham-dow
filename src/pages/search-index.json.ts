import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { entryLocation, entryMetadata, entryPath, getArchiveEntries, seriesPath } from '../lib/archive';
import type { SearchEntry } from '../lib/search';

export const GET: APIRoute = async () => {
  const [entries, series, topics] = await Promise.all([
    getArchiveEntries(), getCollection('series'), getCollection('topics'),
  ]);
  const topicTitles = new Map(topics.map((topic) => [topic.id, topic.data.title]));
  const index: SearchEntry[] = entries.map((entry) => {
    const { section, category } = entryLocation(entry);
    const { title, date, year, description } = entry.data;
    const metadata = [...new Set([...entryMetadata(entry), category.title].filter(Boolean))];
    return {
      title,
      href: entryPath(entry),
      metadata: metadata.join(' · '),
      section: section.title,
      year: date?.getUTCFullYear() ?? year,
      description,
    };
  });

  for (const entry of series) {
    const { title, topic, year, description } = entry.data;
    const metadata = ['Teaching series', year, topicTitles.get(topic ?? '')].filter(Boolean);
    index.push({ title, href: seriesPath(entry), metadata: metadata.join(' · '), year, description });
  }

  return Response.json(index);
};
