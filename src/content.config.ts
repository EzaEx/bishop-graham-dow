import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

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

const talks = defineCollection({
  loader: glob({ base: './src/content/talks', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().trim().min(1),
    type: z.enum(['Sermon', 'Address', 'Meditation', 'Other']),
    date: optionalDate,
    year: optionalYear,
    description: optionalDescription,
    topic: z.string().trim().min(1),
    location: z.string().optional(),
    speaker: z.string().optional(),
    durationMinutes: optionalPositiveInteger,
    // File basename from src/content/series, selected with Pages CMS reference.
    seriesId: z.string().optional(),
    seriesOrder: optionalPositiveInteger,
    recordingUrl: optionalUrl,
    transcriptUrl: optionalUrl,
  }),
});

const series = defineCollection({
  loader: glob({ base: './src/content/series', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().trim().min(1),
    description: optionalDescription,
    topic: z.string().optional(),
    year: optionalYear,
    sharedResourceUrls: z.array(z.url()).optional(),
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

export const collections = {
  talks,
  series,
  'written-works': writtenWorks,
};
