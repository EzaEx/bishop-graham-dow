import { glob, readFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Loader } from 'astro/loaders';
import { parseFrontmatter } from 'astro/markdown';
import legacySlugs from '../content/series-talk-slugs.json';

type NestedTalk = { id: string; topic?: string; notes?: string } & Record<string, unknown>;

const slugsById = new Map(Object.entries(legacySlugs).map(([slug, id]) => [id, slug]));

export function seriesIdFromFile(entry: string, slug?: unknown) {
  return String(slug || entry.replace(/\.md$/i, ''));
}

export function seriesTalksLoader(): Loader {
  return {
    name: 'series-talks',
    async load({ config, store, parseData, renderMarkdown, generateDigest, watcher, logger }) {
      const directory = new URL('content/series/', config.srcDir);
      const directoryPath = fileURLToPath(directory);
      const rootPath = fileURLToPath(config.root);

      async function sync() {
        const entries = new Map<string, NonNullable<ReturnType<typeof store.get>>>();
        for await (const filename of glob('**/*.md', { cwd: directoryPath })) {
          const fileURL = pathToFileURL(resolve(directoryPath, filename));
          const { frontmatter } = parseFrontmatter(await readFile(fileURL, 'utf8'));
          const seriesId = seriesIdFromFile(filename, frontmatter.slug);
          const members = (frontmatter.talks ?? []) as NestedTalk[];
          const filePath = relative(rootPath, fileURLToPath(fileURL));
          for (const [index, member] of members.entries()) {
            const { id: memberId, notes: body = '', topic, ...fields } = member;
            const id = slugsById.get(memberId) ?? memberId;
            if (entries.has(id)) throw new Error(`Duplicate series talk ID "${id}" in ${filePath}.`);
            const raw = {
              ...fields,
              memberId,
              topic: topic?.trim() || frontmatter.topic?.trim() || 'Other Topics',
              seriesId,
              seriesOrder: index + 1,
            };
            const digest = generateDigest({ raw, body, filePath });
            const previous = store.get(id);
            if (previous?.digest === digest) {
              entries.set(id, previous);
              continue;
            }

            const data = await parseData({ id, data: raw, filePath });
            const rendered = await renderMarkdown(body, { fileURL });
            entries.set(id, { id, data, body, filePath, digest, rendered, assetImports: rendered.metadata?.imagePaths });
          }
        }

        for (const id of store.keys()) {
          if (!entries.has(id)) store.delete(id);
        }
        for (const entry of entries.values()) store.set(entry);
      }

      await sync();
      if (watcher) {
        watcher.add(directoryPath);
        let pending = Promise.resolve();
        watcher.on('all', (event, path) => {
          if (!['add', 'change', 'unlink'].includes(event) || !path.startsWith(directoryPath) || !path.endsWith('.md')) return;
          pending = pending.then(sync).catch((error: unknown) => {
            logger.error(`Could not reload series talks: ${error instanceof Error ? error.message : String(error)}`);
          });
        });
      }
    },
  };
}
