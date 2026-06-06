import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const LIBRARY_PATH = path.join(process.env.HOME!, '.claude', 'library');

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
  filename: string;
  frontmatter: {
    title?: string;
    impact?: string;
    tags?: string[];
    chapter?: string;
    [key: string]: unknown;
  };
  content: string;
}

export function getBooks(): Book[] {
  const indexPath = path.join(LIBRARY_PATH, 'index.json');
  const data = JSON.parse(fs.readFileSync(indexPath, 'utf-8'));
  return (data.books as Book[]).filter((b) => b.category !== 'test');
}

export function getBook(name: string): Book | undefined {
  return getBooks().find((b) => b.name === name);
}

export function getReferences(bookName: string): ReferenceFile[] {
  const refsDir = path.join(LIBRARY_PATH, 'books', bookName, 'references');
  if (!fs.existsSync(refsDir)) return [];

  const files = fs.readdirSync(refsDir).filter((f) => f.endsWith('.md'));
  return files.map((filename) => {
    const raw = fs.readFileSync(path.join(refsDir, filename), 'utf-8');
    const slug = filename.replace(/\.md$/, '');
    let data: Record<string, unknown> = {};
    let content = raw;

    const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (fmMatch) {
      content = fmMatch[2]; // Always strip frontmatter from content
      try {
        data = matter('---\n' + fmMatch[1] + '\n---').data;
      } catch {
        // YAML is malformed — extract fields manually
        const titleMatch = fmMatch[1].match(/^title:\s*(.+)$/m);
        if (titleMatch) data.title = titleMatch[1].trim();
        const impactMatch = fmMatch[1].match(/^impact:\s*(.+)$/m);
        if (impactMatch) data.impact = impactMatch[1].trim();
        const chapterMatch = fmMatch[1].match(/^chapter:\s*(.+)$/m);
        if (chapterMatch) data.chapter = chapterMatch[1].trim();
        const tagsMatch = fmMatch[1].match(/^tags:\s*\[(.+)\]$/m);
        if (tagsMatch) {
          data.tags = tagsMatch[1].split(',').map((t: string) => t.trim());
        }
      }
    } else {
      // No frontmatter delimiters — try gray-matter as-is
      try {
        const parsed = matter(raw);
        data = parsed.data;
        content = parsed.content;
      } catch {
        // content stays as raw
      }
    }

    return {
      slug,
      filename,
      frontmatter: data as ReferenceFile['frontmatter'],
      content,
    };
  });
}

export function getReference(
  bookName: string,
  slug: string,
): ReferenceFile | undefined {
  return getReferences(bookName).find((r) => r.slug === slug);
}

export function getBookSkill(bookName: string): string {
  const skillPath = path.join(LIBRARY_PATH, 'books', bookName, 'SKILL.md');
  if (!fs.existsSync(skillPath)) return '';

  const raw = fs.readFileSync(skillPath, 'utf-8');
  const { content } = matter(raw);

  const startMatch = content.match(/^## Level 1\b[^\n]*/m);
  if (!startMatch) return '';

  const startIndex = startMatch.index! + startMatch[0].length;
  const rest = content.slice(startIndex);
  const endMatch = rest.match(/\n---/);
  const section = endMatch ? rest.slice(0, endMatch.index!) : rest;

  return section.trim();
}

export function extractExcerpt(content: string, maxLength = 150): string {
  // Try to find the "Problem This Solves" section first
  const problemMatch = content.match(
    /##\s+Problem This Solves\s*\n+([\s\S]*?)(?=\n##|\n---|\s*$)/,
  );

  let source = problemMatch ? problemMatch[1].trim() : content;

  // Strip markdown syntax to produce plain text
  source = source
    .replace(/^#{1,6}\s+.*/gm, '')                    // headings
    .replace(/\*{1,2}([^*]+)\*{1,2}/g, '$1')          // bold/italic
    .replace(/`([^`]+)`/g, '$1')                       // inline code
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')           // links
    .replace(/^[-*+]\s+/gm, '')                        // list bullets
    .replace(/^\d+\.\s+/gm, '')                        // ordered lists
    .replace(/^>\s+/gm, '')                            // blockquotes
    .replace(/\|[^|]*\|/g, '')                         // table rows
    .replace(/^[-|:\s]+$/gm, '')                       // table separators
    .replace(/```[\s\S]*?```/g, '')                    // code blocks
    .trim();

  // Take the first non-empty paragraph with sufficient length
  const firstParagraph =
    source
      .split(/\n{2,}/)
      .map((p) => p.replace(/\n/g, ' ').trim())
      .find((p) => p.length > 20) ?? '';

  if (firstParagraph.length <= maxLength) return firstParagraph;
  const truncated = firstParagraph.slice(0, maxLength);
  return truncated.slice(0, truncated.lastIndexOf(' ')) + '…';
}
