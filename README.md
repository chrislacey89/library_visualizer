# Library View

> Your personal knowledge library, beautifully browsable.

![Library View — Book Grid](docs/screenshots/hero-grid.png)

**Library View** is a companion web app for [content-to-skill](https://github.com/chrislacey89/content-to-skill) that transforms your processed books into an elegant, browsable library. Feed any PDF or EPUB into content-to-skill, and Library View gives you a polished interface to explore the extracted knowledge — skill overviews, deep references, cross-links, and more.

## The Workflow

Library View is designed to work hand-in-hand with [content-to-skill](https://chrislacey89.github.io/content-to-skill/):

### 1. Process a book with content-to-skill

```bash
# Install the plugin
/install-skill https://github.com/chrislacey89/content-to-skill

# Convert any PDF or EPUB into a structured skill
/content-to-skill path/to/book.pdf
```

content-to-skill distills your book into three layers of knowledge: a brief overview, a situational index, and 8–15 deep reference files — all stored in `~/.claude/library/`.

### 2. Browse in Library View

```bash
git clone https://github.com/chrislacey89/library-view.git
cd library-view
npm install
npm run dev
```

Open `http://localhost:4321` and your entire library is ready to explore.

## Features

### Book Grid with Category Filtering

Filter your library by category — business, technical, philosophy, health, and more. Color-coded badges make it easy to scan at a glance.

![Category Filtering](docs/screenshots/category-filter.png)

### Rich Book Detail Pages

Each book gets a dedicated page with its AI-generated cover, metadata, skill overview distilled from the full text, and a ranked list of references with impact levels.

![Book Detail](docs/screenshots/book-detail.png)

### Deep Reference Browsing

Dive into individual references with full markdown rendering, syntax highlighting, related cross-links, and prev/next navigation across the entire reference set.

![Reference Page](docs/screenshots/reference-page.png)

### Smooth View Transitions

Fluid page-to-page animations with image and title morphing powered by the View Transitions API. Scroll position is preserved across navigation.

### Responsive Design

Works beautifully across screen sizes with an adaptive grid layout.

<p align="center">
  <img src="docs/screenshots/mobile-view.png" alt="Mobile View" width="300" />
</p>

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- A populated library via [content-to-skill](https://github.com/chrislacey89/content-to-skill)

### Quick Start

```bash
git clone https://github.com/chrislacey89/library-view.git
cd library-view
npm install
npm run dev
```

### Commands

| Command             | Action                                      |
| :------------------ | :------------------------------------------ |
| `npm install`       | Install dependencies                        |
| `npm run dev`       | Start local dev server at `localhost:4321`  |
| `npm run build`     | Build production site to `./dist/`          |
| `npm run preview`   | Preview build locally before deploying      |

## How It Works

1. **Data source** — Reads `~/.claude/library/index.json` for book metadata (titles, categories, descriptions, tags).
2. **Cover images** — A prebuild script copies cover images from each book's directory into `public/covers/` so Astro can serve them as static assets.
3. **Static generation** — Astro generates a page for every book and every reference at build time. The entire site is fast, standalone HTML with zero JavaScript frameworks.

## Built With

- [Astro 5](https://astro.build/) — Static site generation with view transitions
- [Tailwind CSS 4](https://tailwindcss.com/) — Utility-first styling
- [Shiki](https://shiki.style/) — Syntax highlighting for code blocks
- [View Transitions API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) — Smooth page animations

## Important Note

This tool is designed for use with content you have legally purchased and own. Please ensure that any books or materials you process through content-to-skill and browse in Library View are ones you have the right to use. Respect authors and publishers by only using legitimately acquired content.

## Links

- [content-to-skill](https://github.com/chrislacey89/content-to-skill) — The companion plugin that converts books into skills
- [content-to-skill docs](https://chrislacey89.github.io/content-to-skill/) — Full documentation and walkthrough
