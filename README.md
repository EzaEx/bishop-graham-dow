# Bishop Graham Dow — Astro foundation

An Astro/TypeScript site for the Bishop Graham Dow teaching archive, currently run locally. The content collections contain the public archive migrated from the Wix site. See [migration notes](MIGRATION.md) for scope, validation, and source gaps.

## Intended technology

- **Now:** Astro, TypeScript, Markdown/YAML front matter, npm and local Git.
- **Later (not connected):** Pages CMS editing files in GitHub; GitHub Pages for hosting; external Dropbox links for recordings and PDFs.
- Books, CDs and DVDs, photos and biographical pages use static Markdown in `src/static-pages/`.

## Requirements and local development

Requires **Node.js 22.23.4 or newer** (or a compatible newer LTS version) and npm. Check `node -v` before starting.

```bash
cd ~/Documents/grad-projects/bishop-graham-dow
npm install
npm run dev
```

Open **http://localhost:4321/**. Stop the server with Ctrl+C.

```bash
npm run check   # Astro + TypeScript diagnostics and content schema validation
npm run build   # Build static output into dist/
```

Use `npm ci` to install the versions recorded in `package-lock.json`.

The `typescript` dependency is intentionally on the supported TypeScript 6 line rather than TypeScript 7, because `@astrojs/check` 0.9.x does not support TypeScript 7 yet.

## Content records

Standalone talks, written works and series each have a Markdown file. Talks that belong to a series are stored as an ordered list inside that series file.

- `src/content/talks/*.md` — standalone sermons, addresses, meditations and other talks.
- `src/content/series/*.md` — series details, shared resources and the ordered `talks` list.
- `src/content/written-works/*.md` — articles, reviews, commendations and other written work.
- `src/content.config.ts` — Astro's content collection schemas and validation.

To add a manual example, create a uniquely named `.md` file in `src/content/talks/` with YAML front matter. Required talk fields are `title`, `type` and `topic`. `date`, `year` and all other fields are optional. Dates use `YYYY-MM-DD`; year can be used on its own when the exact date is unknown. Use one of `Sermon`, `Address`, `Meditation`, or `Other` for `type`.

In Pages CMS, open **Talk Series**, select a series, then add or move talks in **Talks in this series**. Each row has its own title, type, metadata and Dropbox links. The list sets the order on the site. A talk inherits the series topic when its own topic is blank.

Pages CMS generates a stable ID for each new series talk. The IDs of migrated talks are mapped to their existing public URL slugs in `src/content/series-talk-slugs.json`.

## Site structure

- Addresses and Sermons each have topic pages and individual entries. Teaching Series shows talks in sequence and links to shared resources.
- Written Works separates articles, reviews, commendations, and blessings and prayers.
- Edit the starter Resources and About pages in `src/static-pages/`. Their navigation labels and original-site links are configured in `src/lib/archive.ts`. The homepage uses the portrait from the [original Wix homepage](https://www.bishopgrahamdow.com/).

## Pages CMS

`.pages.yml` exposes **Standalone Talks**, **Talk Series**, **Written works**, **Topics**, **Locations** and **Speakers**. Use **Topics → Add topic** to add a choice to both talk forms. Individual talks in a series inherit the series topic unless they have a topic of their own. Use **Locations → Add location** or **Speakers → Add speaker** to add choices to the talk forms. A blank speaker credits Graham Dow. Paste Dropbox links into the recording, transcript or shared resource fields. Each save updates the selected GitHub branch. Imported legacy text is kept in the repository and hidden from the CMS forms and public pages.

## Not implemented

The Resources and About pages currently link to the original for their full material. Search, filtering, pagination and deployment are future work.

## Git

Pull the latest `main` before editing locally so the checkout includes changes saved through Pages CMS.
