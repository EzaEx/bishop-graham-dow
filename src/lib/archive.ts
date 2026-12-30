import { getCollection, type CollectionEntry } from 'astro:content';

export interface Category {
  slug: string;
  title: string;
  description?: string;
  sourceTopic?: string;
  type?: CollectionEntry<'written-works'>['data']['type'];
  legacyPath?: string;
}

interface Section {
  slug: string;
  title: string;
  description: string;
  categories: Category[];
}

const christianYear = { slug: 'christian-year', title: 'The Christian Year' };
const bibleTeaching = { slug: 'bible-teaching', title: 'Bible Teaching' };
const holySpirit = { slug: 'holy-spirit-and-renewal', title: 'Holy Spirit and Renewal' };
const healing = { slug: 'healing-and-deliverance', title: 'Healing and Deliverance' };
const prayer = { slug: 'prayer-and-fasting', title: 'Prayer and Fasting' };
const ministry = { slug: 'church-ministry', title: 'Church Ministry' };
const molly = { slug: 'molly-dow', title: 'Molly Dow', sourceTopic: 'Molly Dow' };

export const sections: Section[] = [
  {
    slug: 'addresses',
    title: 'Addresses',
    description: 'Teaching addresses and meditations, grouped by subject.',
    categories: [
      { ...christianYear, sourceTopic: 'The Christian Year' },
      { ...bibleTeaching, sourceTopic: 'Bible Teaching Addresses' },
      { slug: 'mission', title: 'Mission', sourceTopic: 'Mission Addresses' },
      { ...holySpirit, sourceTopic: 'Holy Spirit & Renewal Addresses' },
      { ...healing, sourceTopic: 'Healing & Deliverance Addresses' },
      { ...prayer, sourceTopic: 'Prayer & Fasting Addresses' },
      { ...ministry, sourceTopic: 'Church Ministry Addresses' },
      molly,
    ],
  },
  {
    slug: 'sermons',
    title: 'Sermons',
    description: 'Sermons from parish churches, cathedrals and special services.',
    categories: [
      { ...christianYear, sourceTopic: 'The Christian Year Sermons' },
      { ...bibleTeaching, sourceTopic: 'Bible Teaching Sermons' },
      { ...holySpirit, sourceTopic: 'Holy Spirit & Renewal Sermons' },
      { ...healing, sourceTopic: 'Healing & Deliverance Sermons' },
      { ...prayer, sourceTopic: 'Prayer and Fasting Sermons' },
      { ...ministry, sourceTopic: 'Church Ministry Sermons' },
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
    title: 'Resources',
    description: 'Books, recordings on CD and DVD, and photographs.',
    categories: [
      { slug: 'books', title: 'Books', description: 'Books written by Graham Dow.', legacyPath: 'book-reviews' },
      { slug: 'cds-and-dvds', title: 'CDs and DVDs', description: 'The catalogue of physical recordings from the original website.', legacyPath: 'resources' },
      { slug: 'photos', title: 'Photos', description: 'Photographs of Graham and Molly Dow and the places connected with their ministry.', legacyPath: 'photos' },
    ],
  },
  {
    slug: 'about',
    title: 'About',
    description: 'Biographical material about Bishop Graham Dow and Molly Dow.',
    categories: [
      { slug: 'general-cv', title: 'General CV', description: 'An overview of Bishop Graham Dow’s life and ministry.', legacyPath: 'biography' },
      { slug: 'particular-interests', title: 'CV of Particular Interests', description: 'Bishop Graham Dow’s work and interests, including his links with the wider Anglican Church.', legacyPath: 'copy-of-published-articles' },
      { slug: 'biographical-clips', title: 'Biographical Clips', description: 'Biographical essays and accounts from different periods of Bishop Graham Dow’s ministry.', legacyPath: 'copy-of-cv-of-particular-interests' },
      { slug: 'molly-dow', title: 'Molly Dow', description: 'Molly Dow’s teaching and writing, with links to her sermons and addresses in the archive.', legacyPath: 'molly' },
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

type TalkEntry = CollectionEntry<'talks'> | CollectionEntry<'seriesTalks'>;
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
  const topic = entry.data.topic;
  const directMatch = section.categories.find((item) => item.sourceTopic === topic);
  const correspondingTopic = sections.flatMap((item) => item.categories)
    .find((item) => item.sourceTopic === topic || item.title === topic);
  const category = directMatch ?? section.categories.find((item) => item.slug === correspondingTopic?.slug);
  return { section, category: category ?? { slug: 'other', title: 'Other Topics' } };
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

export async function getArchiveEntries(): Promise<ArchiveEntry[]> {
  const [talks, seriesTalks, works] = await Promise.all([
    getCollection('talks'), getCollection('seriesTalks'), getCollection('written-works'),
  ]);
  return [...talks, ...seriesTalks, ...works].sort(byTitle);
}

export function sectionCategories(section: Section, entries: ArchiveEntry[]) {
  const hasOther = entries.some((entry) => {
    const location = entryLocation(entry);
    return location.section.slug === section.slug && location.category.slug === 'other';
  });
  return hasOther ? [...section.categories, { slug: 'other', title: 'Other Topics' }] : section.categories;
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
    dateLabel(date, year),
    talk && (talk.speaker?.trim() || 'Graham Dow'),
    talk?.location,
    talk?.durationMinutes === undefined ? undefined : `${talk.durationMinutes} min`,
  ].filter(Boolean);
}
