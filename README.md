# Library View

A web-based visualization app for browsing books processed by the [`content-to-skill`](https://github.com/anthropics/claude-code) Claude Code plugin. It reads from `~/.claude/library/` and presents books, their references, and skill overviews in an interactive UI built with Astro and Tailwind CSS.

## Features

- Book grid with category filtering
- Book detail pages with skill overviews (rendered from `SKILL.md`)
- Reference browsing with full markdown rendering
- View transitions between pages
- Category color coding
- Responsive design

## Prerequisites

Books must exist in `~/.claude/library/`, populated via the `/content-to-skill` slash command in Claude Code. The library directory should contain an `index.json` and a `books/` folder with individual book directories.

## Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## How it works

1. **Data source** — Reads `~/.claude/library/index.json` for book metadata (titles, categories, descriptions).
2. **Cover images** — A prebuild script (`scripts/copy-covers.mjs`) copies cover images from each book's directory into `public/covers/` so Astro can serve them as static assets.
3. **Static generation** — Astro statically generates a page for each book and each reference at build time, so the entire site is fast, standalone HTML.
