import { getCollection, type CollectionEntry } from 'astro:content';

export interface Category {
  slug: string;
  title: string;
  description?: string;
  type?: CollectionEntry<'written-works'>['data']['type'];
}

interface Section {
  slug: string;
  title: string;
  description: string;
  categories: Category[];
  staticPages?: true;
}

const christianYear = { slug: 'christian-year', title: 'The Christian Year' };
const bibleTeaching = { slug: 'bible-teaching', title: 'Bible Teaching' };
const holySpirit = { slug: 'holy-spirit-and-renewal', title: 'Holy Spirit and Renewal' };
const healing = { slug: 'healing-and-deliverance', title: 'Healing and Deliverance' };
const prayer = { slug: 'prayer-and-fasting', title: 'Prayer and Fasting' };
const ministry = { slug: 'church-ministry', title: 'Church Ministry' };
const molly = { slug: 'molly-dow', title: 'Molly Dow' };

export const sections: Section[] = [
  {
    slug: 'addresses',
    title: 'Addresses',
    description: 'Teaching addresses and meditations, grouped by subject.',
    categories: [
      christianYear,
      bibleTeaching,
      { slug: 'mission', title: 'Mission' },
      holySpirit,
      healing,
      prayer,
      ministry,
      molly,
    ],
  },
  {
    slug: 'sermons',
    title: 'Sermons',
    description: 'Sermons from parish churches, cathedrals and special services.',
    categories: [
      christianYear,
      bibleTeaching,
      holySpirit,
      healing,
      prayer,
      ministry,
      molly,
    ],
  },
  {
    slug: 'written-works',
    title: 'Written Works',
    description: 'Published articles, book reviews, commendations, blessings and prayers.',
    categories: [
      { slug: 'articles', title: 'Published Articles', type: 'Article' },
      { slug: 'book-reviews', title: 'Book Reviews', type: 'Review' },
      { slug: 'commendations', title: 'Commendations', type: 'Commendation' },
      { slug: 'blessings-and-prayers', title: 'Blessings and Prayers', type: 'Other' },
    ],
  },
  {
    slug: 'resources',
    staticPages: true,
    title: 'Resources',
    description: 'Books, recordings on CD and DVD, and photographs.',
    categories: [
      { slug: 'books', title: 'Books', description: 'Books written by Graham Dow.' },
      { slug: 'cds-and-dvds', title: 'CDs and DVDs', description: 'CD catalogue and links to the video recordings.' },
      { slug: 'photos', title: 'Photos', description: 'Photographs of Graham and Molly Dow and the places connected with their ministry.' },
    ],
  },
  {
    slug: 'about',
    staticPages: true,
    title: 'About',
    description: 'Biographical material about Bishop Graham Dow and Molly Dow.',
    categories: [
      { slug: 'general-cv', title: 'General CV', description: 'An overview of Bishop Graham Dow’s life and ministry.' },
      { slug: 'particular-interests', title: 'CV of Particular Interests', description: 'Bishop Graham Dow’s work and interests, including his links with the wider Anglican Church.' },
      { slug: 'biographical-clips', title: 'Biographical Clips', description: 'Biographical essays and accounts from different periods of Bishop Graham Dow’s ministry.' },
      { slug: 'molly-dow', title: 'Molly Dow', description: 'Molly Dow’s teaching and writing, with links to her sermons and addresses in the archive.' },
    ],
  },
];

export const navigation = [
  { title: 'Addresses', href: '/addresses/' },
  { title: 'Sermons', href: '/sermons/' },
  { title: 'Series', href: '/series/' },
  { title: 'Written Works', href: '/written-works/' },
  { title: 'Resources', href: '/resources/' },
  { title: 'About', href: '/about/' },
];

type StoredTalk = CollectionEntry<'talks'> | CollectionEntry<'seriesTalks'>;
type TalkEntry = StoredTalk & { topic: Category; location?: string; speakerName?: string; bibleBookTitle?: string };
export type ArchiveEntry = TalkEntry | CollectionEntry<'written-works'>;
type SeriesEntry = CollectionEntry<'series'>;

export function byTitle(a: ArchiveEntry | SeriesEntry, b: ArchiveEntry | SeriesEntry) {
  return a.data.title.localeCompare(b.data.title, 'en-GB');
}

function archiveDate({ date, year }: { date?: Date; year?: number }) {
  if (!date) return (year ?? 0) * 10_000;
  return date.getUTCFullYear() * 10_000 + (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
}

export function byNewest(a: ArchiveEntry | SeriesEntry, b: ArchiveEntry | SeriesEntry) {
  return archiveDate(b.data) - archiveDate(a.data) || byTitle(a, b);
}

export function bySeriesOrder(a: TalkEntry, b: TalkEntry) {
  const order = (entry: TalkEntry) => entry.collection === 'seriesTalks' ? entry.data.seriesOrder : Infinity;
  return order(a) - order(b) || byNewest(a, b);
}

export function groupTopicTalks(talks: TalkEntry[], allSeries: SeriesEntry[]) {
  const seriesById = new Map(allSeries.map((series) => [series.id, series]));
  const standalone: TalkEntry[] = [];
  const seriesGroups: { series: SeriesEntry; talks: TalkEntry[]; newest: number }[] = [];
  const groupedTalks = Map.groupBy(talks, (talk) => talk.collection === 'seriesTalks' ? talk.data.seriesId : undefined);
  for (const [seriesId, members] of groupedTalks) {
    const series = seriesId ? seriesById.get(seriesId) : undefined;
    if (series) {
      const newest = Math.max(archiveDate(series.data), ...members.map((member) => archiveDate(member.data)));
      seriesGroups.push({ series, talks: members.sort(bySeriesOrder), newest });
    } else {
      standalone.push(...members);
    }
  }

  standalone.sort(byNewest);
  seriesGroups.sort((a, b) => b.newest - a.newest || byTitle(a.series, b.series));
  return { standalone, seriesGroups };
}

export function entryLocation(entry: ArchiveEntry) {
  const slug = entry.collection === 'written-works' ? 'written-works'
    : entry.data.type === 'Sermon' ? 'sermons' : 'addresses';
  const section = sections.find((item) => item.slug === slug)!;
  if (entry.collection === 'written-works') {
    return { section, category: section.categories.find((item) => item.type === entry.data.type)! };
  }
  return { section, category: entry.topic };
}

export function categoryPath(section: Section, category: Category) {
  return `/${section.slug}/${category.slug}/`;
}

export function entryPath(entry: ArchiveEntry) {
  const { section, category } = entryLocation(entry);
  return `${categoryPath(section, category)}${entry.id}/`;
}

export function seriesPath(entry: SeriesEntry) {
  return `/series/${entry.id}/`;
}

export async function getTalkEntries(): Promise<TalkEntry[]> {
  const [standalone, seriesTalks, topics, locations, speakers, bibleBooks] = await Promise.all([
    getCollection('talks'), getCollection('seriesTalks'), getCollection('topics'), getCollection('locations'),
    getCollection('speakers'), getCollection('bible-books'),
  ]);
  const categories = new Map(topics.map((topic) => [topic.id, { slug: topic.id, title: topic.data.title }]));
  const locationTitles = new Map(locations.map((location) => [location.id, location.data.title]));
  const speakerNames = new Map(speakers.map((speaker) => [speaker.id, speaker.data.title]));
  const bibleBookTitles = new Map(bibleBooks.map(({ data }) => [data.id, data.title]));
  const other = { slug: 'other', title: 'Other Topics' };
  return [...standalone, ...seriesTalks].map((entry) => ({
    ...entry,
    bibleBookTitle: entry.data.bibleBook ? bibleBookTitles.get(entry.data.bibleBook) : undefined,
    topic: categories.get(entry.data.topic) ?? other,
    location: entry.data.location ? locationTitles.get(entry.data.location) : undefined,
    speakerName: entry.data.speaker?.trim() ? speakerNames.get(entry.data.speaker.trim()) : 'Graham Dow',
  }));
}

export async function getArchiveEntries(): Promise<ArchiveEntry[]> {
  const [talks, works] = await Promise.all([getTalkEntries(), getCollection('written-works')]);
  return [...talks, ...works].sort(byTitle);
}

export function sectionCategories(section: Section, entries: ArchiveEntry[]) {
  const categories = new Map(section.categories.map((category) => [category.slug, category]));
  for (const entry of entries) {
    const { category } = entryLocation(entry);
    categories.set(category.slug, category);
  }
  return [...categories.values()];
}

export function sourceSection(entry: ArchiveEntry) {
  return entry.body?.match(/^\*\*Source section:\*\* (.+)$/m)?.[1];
}

export function dateLabel(date?: Date, year?: number) {
  return date ? new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(date) : year?.toString();
}

export function entryMetadata(entry: ArchiveEntry) {
  const { type, date, year } = entry.data;
  const talk = entry.collection === 'written-works' ? undefined : entry.data;
  return [
    type === 'Other' ? undefined : type,
    entry.collection === 'written-works' ? undefined : entry.bibleBookTitle,
    dateLabel(date, year),
    entry.collection === 'written-works' ? undefined : entry.speakerName,
    entry.collection === 'written-works' ? undefined : entry.location,
    talk?.durationMinutes === undefined ? undefined : `${talk.durationMinutes} min`,
  ].filter(Boolean);
}
