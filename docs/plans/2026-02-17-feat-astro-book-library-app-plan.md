---
title: "feat: Astro Book Library App with View Transitions"
type: feat
status: completed
date: 2026-02-17
---

# Astro Book Library App with View Transitions

## Overview

Build an Astro application that consumes the book library at `~/.claude/library`, displaying books as cards with Spotify-clone-inspired dark UI and smooth view transitions between the home grid and individual book detail pages. The app renders markdown reference files with proper parsing (frontmatter, tables, code blocks, blockquotes).

## Problem Statement / Motivation

The `~/.claude/library` contains 13 books with rich markdown reference files, cover images, and structured metadata (JSON). There is currently no visual way to browse this library. This app provides an attractive, browsable interface with smooth navigation inspired by the Spotify-clone Astro transitions demo.

## Data Source Analysis

### Library Structure (`~/.claude/library`)

```
~/.claude/library/
├── index.json              # Master index (13 books, categories, tags)
└── books/
    └── <book-name>/
        ├── book.json       # Per-book metadata (title, author, year, category, tags, referenceFiles, coverImage)
        ├── cover.png       # Book cover image
        ├── cover-generated.png  # AI-generated cover (some books)
        ├── SKILL.md        # Skill definition with quick reference tables
        └── references/
            └── *.md        # Markdown reference files with YAML frontmatter
```

### Markdown Content Features (must parse correctly)

- YAML frontmatter (`title`, `impact`, `tags`, `chapter`)
- Headers (h1-h6)
- Tables (pipe tables)
- Code blocks with language syntax highlighting
- Blockquotes
- Bold/italic inline formatting
- Ordered/unordered lists
- Inline code
- ASCII art / diagrams in code blocks
- Links (relative references between files)

### Book Categories

- `business` (6 books)
- `technical` (3 books)
- `philosophy` (1 book)
- `health` (1 book)
- `test` (1 book - can be filtered out)

## Proposed Solution

### Architecture

**Astro v5 SSG app** with:
- **Tailwind CSS v4** for styling (dark theme)
- **Astro View Transitions** (`<ClientRouter />`) for smooth page navigation
- **Custom data loader** reading from `~/.claude/library` at build time
- **Markdown rendering** via Astro's built-in markdown pipeline with remark/rehype plugins
- **No left sidebar** - full-width card grid layout

### Design Inspiration (from Spotify clone)

Adapted for a book library context:

| Spotify Clone Element | Library App Adaptation |
|----------------------|----------------------|
| Playlist cards with cover art | Book cards with cover images |
| Playlist detail page with hero | Book detail page with cover hero + gradient |
| Left sidebar navigation | **Removed** - top nav or no nav (full-width grid) |
| Song table on detail page | Reference file list on book detail page |
| Dynamic color context (`--context-color`) | Per-book accent color derived from category |
| Grid layout (responsive columns) | Same responsive grid for book cards |
| Hover effects (shadow, play button reveal) | Hover effects (shadow, "Read" button reveal) |
| Dark theme (zinc-900/950 background) | Same dark theme |
| View transitions on card-to-detail | Same view transitions on card-to-detail |

### Color Scheme by Category

```typescript
const categoryColors = {
  business:   { accent: "#22c55e", dark: "#14532d" },  // green
  technical:  { accent: "#3b82f6", dark: "#1e3a5f" },  // blue
  philosophy: { accent: "#a855f7", dark: "#581c87" },  // purple
  health:     { accent: "#f97316", dark: "#7c2d12" },  // orange
  test:       { accent: "#6b7280", dark: "#374151" },  // gray
};
```

## Technical Approach

### Phase 1: Project Setup & Data Layer

#### 1.1 Initialize Astro Project

```bash
# In /Users/christopherlacey/Documents/library_view
npm create astro@latest . -- --template minimal
npx astro add tailwind
```

**Files to create/modify:**

- `astro.config.mjs` - Astro config with Tailwind, markdown plugins
- `tailwind.config.mjs` - Dark mode, custom colors (`context` variable)
- `tsconfig.json` - Strict mode

#### 1.2 Data Loading Layer

**`src/lib/data.ts`** - Load library data at build time:

```typescript
import fs from "node:fs";
import path from "node:path";

const LIBRARY_PATH = path.join(process.env.HOME!, ".claude", "library");

export interface Book {
  name: string;
  title: string;
  author: string | null;
  year: number | null;
  category: string;
  tags: string[];
  description: string;
  referenceFiles: string[];
  coverImage: string;
}

export interface ReferenceFile {
  slug: string;
  frontmatter: Record<string, any>;
  content: string;       // raw markdown
}

export function getBooks(): Book[] { /* read index.json */ }
export function getBook(name: string): Book { /* read book.json */ }
export function getBookCoverPath(name: string): string { /* resolve cover.png path */ }
export function getReferences(bookName: string): ReferenceFile[] { /* read references/*.md */ }
export function getReference(bookName: string, slug: string): ReferenceFile { /* read single ref */ }
```

**`src/lib/colors.ts`** - Category color definitions

#### 1.3 Static Asset Handling

Book covers live outside `src/` at `~/.claude/library/books/*/cover.png`. Strategy:

- Use an Astro endpoint or build script to copy/symlink covers into `public/covers/` at build time
- Or use a custom Vite plugin to resolve cover paths
- **Simplest approach**: A `prebuild` script that copies covers to `public/covers/<book-name>.png`

**`scripts/copy-covers.ts`**:
```typescript
// Copies ~/.claude/library/books/*/cover.png → public/covers/<name>.png
```

Add to `package.json`:
```json
"scripts": {
  "prebuild": "node scripts/copy-covers.mjs",
  "predev": "node scripts/copy-covers.mjs"
}
```

### Phase 2: Layout & Core Components

#### 2.1 Layout

**`src/layouts/Layout.astro`**:
- Dark theme (`<html class="dark">`)
- `<ClientRouter fallback="none" />` in `<head>`
- CSS variables: `--context-color`, `--color-background: theme(colors.zinc.950)`
- Custom scrollbar styling (matching Spotify clone)
- Full-width body (no sidebar)

**`src/layouts/layout.css`**:
- Global dark styles
- Scrollbar customization
- Fade/scale animations for view transitions
- Markdown content styling (`.prose` or custom styles for rendered markdown)

#### 2.2 Core Components

**`src/components/BookCard.astro`**:
- Cover image with shadow
- Title, author, year
- Category badge
- Hover effect: shadow increase, "Explore" button reveal (like play button)
- `transition:name={\`book-${book.name}-image\`}` on cover
- `transition:name={\`book-${book.name}-title\`}` on title
- `data-color={categoryColor.dark}` for context color switching

**`src/components/PageHeader.astro`**:
- Back button (home link)
- App title/branding
- `transition:persist` to keep across navigations

**`src/components/ReferenceCard.astro`**:
- Card for each reference file in a book
- Shows title (from frontmatter), impact badge, tags
- Links to reference detail page

**`src/components/CategoryBadge.astro`**:
- Small pill/badge showing book category with category color

**`src/components/TagList.astro`**:
- Renders a list of tags as small pills

**`src/components/MarkdownContent.astro`**:
- Wrapper for rendered markdown with proper prose styling
- Handles tables, code blocks, blockquotes with dark-theme appropriate styles

### Phase 3: Pages & Routing

#### 3.1 Home Page

**`src/pages/index.astro`** → `/`

- Greeting/hero section with gradient background
- Category filter tabs (All, Business, Technical, Philosophy, Health)
- Responsive card grid:
  - Mobile: 1 column
  - SM: 2 columns
  - LG: 3 columns
  - XL: 4 columns
- Each card links to `/book/<name>`
- Dynamic context color on card hover

#### 3.2 Book Detail Page

**`src/pages/book/[name].astro`** → `/book/<book-name>`

- `getStaticPaths()` generates routes for all books
- Hero section:
  - Large cover image (animated via `transition:name`)
  - Book title (animated via `transition:name`)
  - Author, year, category badge
  - Description text
  - Gradient background using book's category color
- Reference files section:
  - Grid/list of reference file cards
  - Each links to `/book/<name>/<ref-slug>`
- SKILL.md content rendered below (the "quick reference" overview)

#### 3.3 Reference Detail Page

**`src/pages/book/[name]/[ref].astro`** → `/book/<book-name>/<reference-slug>`

- `getStaticPaths()` generates routes for all book × reference combinations
- Header with breadcrumb: Home > Book Title > Reference Title
- Frontmatter metadata display (impact, tags, chapter)
- Full markdown content rendered with proper styling
- Navigation: prev/next reference links

### Phase 4: Markdown Rendering & Styling

#### 4.1 Markdown Pipeline Configuration

**`astro.config.mjs`**:
```javascript
import { defineConfig } from "astro/config";
import tailwindcss from "@astrojs/tailwind";

export default defineConfig({
  integrations: [tailwindcss()],
  markdown: {
    syntaxHighlight: "shiki",
    shikiConfig: {
      theme: "github-dark",
    },
  },
});
```

#### 4.2 Custom Markdown Rendering

Since references are external files (not in `src/content/`), we'll use a **custom rendering approach**:

1. Read raw markdown from `~/.claude/library/books/*/references/*.md`
2. Parse frontmatter with `gray-matter`
3. Render markdown to HTML using `marked` or Astro's unified pipeline
4. Apply Tailwind Typography (`@tailwindcss/typography`) prose classes for styling

**Alternative (preferred):** Use Astro's content collections with `glob()` loader pointing to `~/.claude/library`:

```typescript
// src/content.config.ts
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const references = defineCollection({
  loader: glob({
    pattern: "books/*/references/*.md",
    base: path.join(process.env.HOME!, ".claude", "library"),
  }),
  schema: z.object({
    title: z.string(),
    impact: z.string().optional(),
    tags: z.array(z.string()).optional(),
    chapter: z.string().optional(),
  }),
});

export const collections = { references };
```

Then use `getCollection("references")` and `render(entry)` for proper Astro markdown rendering with all plugins.

#### 4.3 Prose Styling (Dark Theme)

Tailwind Typography plugin with dark theme overrides:

```css
.prose {
  --tw-prose-body: theme(colors.zinc.300);
  --tw-prose-headings: theme(colors.white);
  --tw-prose-links: theme(colors.green.400);
  --tw-prose-bold: theme(colors.white);
  --tw-prose-code: theme(colors.green.300);
  --tw-prose-pre-bg: theme(colors.zinc.800);
  --tw-prose-th-borders: theme(colors.zinc.600);
  --tw-prose-td-borders: theme(colors.zinc.700);
}
```

### Phase 5: View Transitions

#### 5.1 Transition Definitions

| Element | Transition Name | Pages |
|---------|----------------|-------|
| Book cover image | `book-{name}-image` | index ↔ book detail |
| Book title | `book-{name}-title` | index ↔ book detail |
| Page header | `page-header` (persist) | all pages |
| Category badge | `book-{name}-badge` | index ↔ book detail |

#### 5.2 Custom Animations

- Cards on home page: fade-in with slight scale-up on page load (`.el-to-fade` pattern from reference)
- Detail page content: slide-in from bottom
- Reference content: crossfade between references

#### 5.3 Context Color Switching

JavaScript in Layout that:
1. Listens to `mouseover` on `.book-card` elements
2. Reads `data-color` attribute
3. Sets `--context-color` CSS variable
4. Applies to gradient backgrounds with debounce

```javascript
document.addEventListener("astro:page-load", () => {
  const cards = document.querySelectorAll(".book-card");
  cards.forEach(card => {
    card.addEventListener("mouseenter", () => {
      const color = card.dataset.color;
      document.documentElement.style.setProperty("--context-color", color);
    });
  });
});
```

## File Tree (Complete)

```
library_view/
├── public/
│   ├── covers/                    # Copied at build time from ~/.claude/library
│   │   ├── ai-agents-principles.png
│   │   ├── obviously-awesome.png
│   │   └── ... (13 total)
│   └── favicon.svg
├── scripts/
│   └── copy-covers.mjs           # Prebuild script to copy cover images
├── src/
│   ├── components/
│   │   ├── BookCard.astro         # Book card for grid
│   │   ├── CategoryBadge.astro    # Category pill
│   │   ├── CategoryFilter.astro   # Filter tabs (All, Business, Technical, etc.)
│   │   ├── MarkdownContent.astro  # Styled markdown wrapper
│   │   ├── PageHeader.astro       # Persistent header with back nav
│   │   ├── ReferenceCard.astro    # Reference file card for book detail
│   │   └── TagList.astro          # Tag pills list
│   ├── layouts/
│   │   ├── Layout.astro           # Main layout with ClientRouter
│   │   └── layout.css             # Global styles, scrollbar, animations
│   ├── lib/
│   │   ├── data.ts                # Library data loading functions
│   │   └── colors.ts              # Category color definitions
│   ├── pages/
│   │   ├── index.astro            # Home page - book grid
│   │   └── book/
│   │       ├── [name].astro       # Book detail page
│   │       └── [name]/
│   │           └── [ref].astro    # Reference detail page
│   ├── content.config.ts          # Content collection for references
│   └── env.d.ts                   # Type definitions
├── astro.config.mjs
├── tailwind.config.mjs
├── tsconfig.json
├── package.json
└── docs/
    └── plans/
        └── 2026-02-17-feat-astro-book-library-app-plan.md
```

## Acceptance Criteria

### Functional Requirements

- [x] Home page displays all books (except `test-run`) as cards in a responsive grid
- [x] Each card shows cover image, title, author, year, and category badge
- [x] Clicking a card navigates to the book detail page with smooth view transition (cover image morphs)
- [x] Book detail page shows large cover, metadata, description, and list of reference files
- [x] Clicking a reference navigates to the reference detail page
- [x] Reference detail page renders full markdown with proper formatting:
  - [x] YAML frontmatter parsed and displayed as metadata
  - [x] Tables render correctly with borders/styling
  - [x] Code blocks have syntax highlighting (Shiki, github-dark theme)
  - [x] Blockquotes styled distinctively
  - [x] Lists, bold, italic, inline code all render correctly
- [x] Category filtering works on home page
- [x] Back navigation works from any page
- [x] View transitions animate smoothly between all page levels

### Non-Functional Requirements

- [x] Dark theme throughout (zinc-900/950 backgrounds)
- [x] Responsive: works on mobile (1 col), tablet (2 col), desktop (3-4 col)
- [x] Static site generation - no runtime server needed
- [x] Build completes without errors
- [x] All 12 books load correctly from `~/.claude/library` (test-run filtered out)

## Dependencies & Risks

### Dependencies

- `astro` v5+ (for `<ClientRouter />`, content collections with `glob()`)
- `@astrojs/tailwind` (styling)
- `@tailwindcss/typography` (prose styling for markdown)
- `gray-matter` (if not using content collections for all markdown)
- Node.js filesystem access to `~/.claude/library` at build time

### Risks

| Risk | Mitigation |
|------|-----------|
| `glob()` loader may not support paths outside `src/` cleanly | Fallback: use custom loader or read files manually in `data.ts` |
| Cover images are PNGs that may be large | Use Astro's `<Image>` component for optimization |
| Some books have `null` author/year | Handle with fallback display ("Unknown Author") |
| Reference file relative links won't resolve | Rewrite relative links during markdown processing |
| Content collection ID generation from external paths may be odd | Test and adjust ID extraction logic |

## Implementation Phases Summary

| Phase | Description | Key Files |
|-------|-------------|-----------|
| 1 | Project setup, data layer, cover copy script | `astro.config.mjs`, `src/lib/data.ts`, `scripts/copy-covers.mjs` |
| 2 | Layout, core components, dark theme | `src/layouts/Layout.astro`, `src/components/*.astro` |
| 3 | Pages & routing (home, book detail, reference detail) | `src/pages/**/*.astro` |
| 4 | Markdown rendering & prose styling | `src/content.config.ts`, `layout.css` prose styles |
| 5 | View transitions & animations | `transition:name` directives, animation CSS, context color JS |

## References & Research

### Internal References
- Library index: `~/.claude/library/index.json`
- Book metadata: `~/.claude/library/books/*/book.json`
- Reference markdown: `~/.claude/library/books/*/references/*.md`

### External References
- [Astro View Transitions (v5)](https://docs.astro.build/en/guides/view-transitions/) - `<ClientRouter />` API
- [Astro Content Collections (v5)](https://docs.astro.build/en/guides/content-collections/) - `glob()` loader
- [Spotify Astro Transitions](https://github.com/igorm84/spotify-astro-transitions) - Design inspiration
- [Tailwind Typography](https://github.com/tailwindlabs/tailwindcss-typography) - Prose styling
- [Shiki](https://shiki.style/) - Syntax highlighting
