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

    try {
      const parsed = matter(raw);
      data = parsed.data;
      content = parsed.content;
    } catch {
      // Frontmatter has invalid YAML (e.g. unquoted colons) - extract manually
      const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      if (match) {
        content = match[2];
        // Try to extract title from the broken YAML
        const titleMatch = match[1].match(/^title:\s*(.+)$/m);
        if (titleMatch) data.title = titleMatch[1].trim();
        const impactMatch = match[1].match(/^impact:\s*(.+)$/m);
        if (impactMatch) data.impact = impactMatch[1].trim();
        const chapterMatch = match[1].match(/^chapter:\s*(.+)$/m);
        if (chapterMatch) data.chapter = chapterMatch[1].trim();
        const tagsMatch = match[1].match(/^tags:\s*\[(.+)\]$/m);
        if (tagsMatch) {
          data.tags = tagsMatch[1].split(',').map((t: string) => t.trim());
        }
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
