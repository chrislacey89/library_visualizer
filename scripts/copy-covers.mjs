import fs from 'node:fs';
import path from 'node:path';

const LIBRARY_PATH = path.join(process.env.HOME, '.claude', 'library');
const OUTPUT_DIR = path.join(process.cwd(), 'public', 'covers');

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const indexData = JSON.parse(
  fs.readFileSync(path.join(LIBRARY_PATH, 'index.json'), 'utf-8'),
);

for (const book of indexData.books) {
  const coverSrc = path.join(LIBRARY_PATH, 'books', book.name, 'cover.png');
  const coverDest = path.join(OUTPUT_DIR, `${book.name}.png`);

  if (fs.existsSync(coverSrc)) {
    fs.copyFileSync(coverSrc, coverDest);
    console.log(`Copied: ${book.name}.png`);
  } else {
    console.warn(`Missing cover: ${coverSrc}`);
  }
}

console.log('Done copying covers.');

// Copy book images and diagrams
for (const book of indexData.books) {
  for (const subdir of ['images', 'diagrams']) {
    const srcDir = path.join(LIBRARY_PATH, 'books', book.name, subdir);
    const destDir = path.join(process.cwd(), 'public', 'book-images', book.name, subdir);
    if (fs.existsSync(srcDir)) {
      fs.mkdirSync(destDir, { recursive: true });
      for (const file of fs.readdirSync(srcDir)) {
        fs.copyFileSync(path.join(srcDir, file), path.join(destDir, file));
        console.log(`Copied: book-images/${book.name}/${subdir}/${file}`);
      }
    }
  }
}

console.log('Done copying book images.');
