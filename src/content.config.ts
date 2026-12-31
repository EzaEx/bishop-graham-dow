import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { seriesIdFromFile, seriesTalksLoader } from './loaders/series-talks';

// Empty CMS form fields should behave like fields omitted from front matter.
const emptyToUndefined = (value: unknown) =>
  value === '' || value === null ? undefined : value;

const optionalDescription = z.preprocess(
  emptyToUndefined,
  z.string().trim().min(1).optional(),
);

const optionalDate = z.preprocess(
  emptyToUndefined,
  z.coerce.date().optional(),
);
const optionalYear = z.preprocess(
  emptyToUndefined,
  z.coerce.number().int().min(1).max(9999).optional(),
);
const optionalPositiveInteger = z.preprocess(
  emptyToUndefined,
  z.coerce.number().int().positive().optional(),
);
const optionalUrl = z.preprocess(
  emptyToUndefined,
  z.url().optional(),
);

const talkFields = z.object({
  title: z.string().trim().min(1),
  type: z.enum(['Sermon', 'Address', 'Meditation', 'Other']),
  date: optionalDate,
  year: optionalYear,
  description: optionalDescription,
  location: z.string().optional(),
  speaker: z.string().optional(),
  bibleBook: z.preprocess(emptyToUndefined, z.uuidv4().optional()),
  durationMinutes: optionalPositiveInteger,
  recordingUrl: optionalUrl,
  transcriptUrl: optionalUrl,
});

const talks = defineCollection({
  loader: glob({ base: './src/content/talks', pattern: '**/*.md' }),
  schema: talkFields.extend({ topic: z.string().trim().min(1) }),
});

const seriesTalks = defineCollection({
  loader: seriesTalksLoader(),
  schema: talkFields.extend({
    memberId: z.uuidv4(),
    topic: z.string().trim().min(1),
    seriesId: z.string().min(1),
    seriesOrder: z.number().int().positive(),
  }),
});

const series = defineCollection({
  loader: glob({
    base: './src/content/series',
    pattern: '**/*.md',
    generateId: ({ entry, data }) => seriesIdFromFile(entry, data.slug),
  }),
  schema: z.object({
    title: z.string().trim().min(1),
    description: optionalDescription,
    topic: z.string().optional(),
    year: optionalYear,
    sharedResourceUrls: z.array(z.url()).optional(),
    sharedResourceScope: optionalDescription,
    relatedTalks: z.array(reference('talks')).optional(),
    talks: z.array(talkFields.extend({
      id: z.uuidv4(),
      topic: z.string().optional(),
      notes: z.string().optional(),
    })).optional(),
  }),
});

const writtenWorks = defineCollection({
  loader: glob({ base: './src/content/written-works', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().trim().min(1),
    type: z.enum(['Article', 'Review', 'Commendation', 'Other']),
    date: optionalDate,
    year: optionalYear,
    description: optionalDescription,
    documentUrl: optionalUrl,
  }),
});

const topics = defineCollection({
  loader: glob({ base: './src/content/topics', pattern: '*.md' }),
  schema: z.object({ title: z.string().trim().min(1) }),
});

const locations = defineCollection({
  loader: glob({ base: './src/content/locations', pattern: '*.md' }),
  schema: z.object({ title: z.string().trim().min(1) }),
});

const speakers = defineCollection({
  loader: glob({ base: './src/content/speakers', pattern: '*.md' }),
  schema: z.object({ title: z.string().trim().min(1) }),
});

const bibleBooks = defineCollection({
  loader: glob({ base: './src/content/bible-books', pattern: '*.md' }),
  schema: z.object({ id: z.uuidv4(), title: z.string().trim().min(1) }),
});

export const collections = {
  'bible-books': bibleBooks,
  topics,
  locations,
  speakers,
  talks,
  seriesTalks,
  series,
  'written-works': writtenWorks,
};
