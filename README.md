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

The included `package-lock.json` is a **starter manifest only** because the scaffold was assembled in an environment without npm registry access. **The first `npm install` must populate the full dependency lockfile**. Commit the updated lockfile alongside the source files after it has installed successfully. Don't use `npm ci` until the lockfile is complete.

The `typescript` dependency is intentionally on the supported TypeScript 6 line rather than TypeScript 7, because `@astrojs/check` 0.9.x does not support TypeScript 7 yet.

## Content records

Each Markdown file is one record. The file's **basename** is its stable ID.

- `src/content/talks/*.md` — sermons, addresses, meditations and other talks.
- `src/content/series/*.md` — series descriptors.
- `src/content/written-works/*.md` — articles, reviews, commendations and other written work.
- `src/content.config.ts` — Astro's content collection schemas and validation.

To add a manual example, create a uniquely named `.md` file in `src/content/talks/` with YAML front matter. Required talk fields are `title`, `type` and `topic`. `date`, `year` and all other fields are optional. Dates use `YYYY-MM-DD`; year can be used on its own when the exact date is unknown. Use one of `Sermon`, `Address`, `Meditation`, or `Other` for `type`.

To associate a talk with a series, set `seriesId` to the **series file basename**, without `.md` (e.g. `joy-in-the-holy-spirit`). `seriesOrder` is an optional positive integer. Talk detail pages link to their series when the ID matches. Series pages display talks by `seriesOrder`.

In addition to front matter, records may contain Markdown body text.

## Site structure

- Addresses and Sermons each have topic pages and individual entries. Teaching Series shows talks in sequence and links to shared resources.
- Written Works separates articles, reviews, commendations, and blessings and prayers.
- Edit the starter Resources and About pages in `src/static-pages/`. Their navigation labels and original-site links are configured in `src/lib/archive.ts`. The homepage uses the portrait from the [original Wix homepage](https://www.bishopgrahamdow.com/).

## Pages CMS preparation

`.pages.yml` describes form fields for editing the three collections. It uses a series reference selector and simple optional URL inputs for externally hosted media; it does not upload to Dropbox.

The **hosted Pages CMS cannot be fully tested until this local repository is published to GitHub** and connected to Pages CMS. No GitHub account, repository, remote, authentication or Pages CMS service is created here.

## Not implemented

The Resources and About pages currently link to the original for their full material. Search, filtering, pagination, deployment, and the live Pages CMS connection are future work.

## Git

The included folder is a local Git repository if extracted with hidden files. There is no remote. If no Git identity is configured, the repository has no initial commit. After the first successful npm install, run:

```bash
git status
git add .
git commit -m "Initial Astro scaffold"
```

Only commit when your local Git identity is configured. Check `git remote -v` to confirm no remotes have been added.
