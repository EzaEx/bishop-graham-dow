export interface SearchEntry {
  title: string;
  href: string;
  metadata: string;
  section?: string;
  year?: number;
  description?: string;
}

function normalize(value: string) {
  return value.normalize('NFKD')
    .toLowerCase()
    .replace(/\p{M}/gu, '')
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function searchArchive(entries: SearchEntry[], query: string) {
  const phrase = normalize(query);
  if (!phrase) return [];
  const terms = [...new Set(phrase.split(' '))];

  const matches = entries.flatMap((entry) => {
    const title = normalize(entry.title);
    const titleWords = title.split(' ');
    const metadata = normalize(`${entry.metadata} ${entry.section ?? ''}`).split(' ');
    const description = normalize(entry.description ?? '').split(' ');
    let score = title === phrase ? 30 : title.includes(phrase) ? 15 : 0;
    for (const term of terms) {
      if (titleWords.some((word) => word.startsWith(term))) score += 8;
      else if (metadata.some((word) => word.startsWith(term))) score += 4;
      else if (description.some((word) => word.startsWith(term))) score += 1;
      else return [];
    }
    return [{ entry, score }];
  });

  return matches.sort((a, b) => b.score - a.score
    || (b.entry.year ?? 0) - (a.entry.year ?? 0)
    || a.entry.title.localeCompare(b.entry.title, 'en-GB'))
    .map(({ entry }) => entry);
}
