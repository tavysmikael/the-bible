import { readFile, readdir, mkdir, writeFile, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { sourceBookSchema, slugify, type SourceBook } from '../src/index.ts';

const root = fileURLToPath(new URL('../../../', import.meta.url));
export async function buildBible(output = join(root, 'apps/mobile/assets/bible.db')) {
  const directory = join(root, 'packages/bible-data/data');
  const files = (await readdir(directory)).filter((file) => file.endsWith('.json')).sort();
  const digest = createHash('sha256');
  const books: SourceBook[] = [];
  for (const file of files) {
    const bytes = await readFile(join(directory, file));
    digest.update(file).update(bytes);
    books.push(sourceBookSchema.parse(JSON.parse(bytes.toString()) as unknown));
  }
  books.sort((a, b) => a.id - b.id);
  if (books.length !== 66 || new Set(books.map((b) => b.id)).size !== 66)
    throw new Error('INVALID_BOOKS');
  const hash = digest.digest('hex');
  await mkdir(dirname(output), { recursive: true });
  const temporary = `${output}.building-${process.pid}-${Date.now()}`;
  const db = new DatabaseSync(temporary);
  let verseCount = 0;
  try {
    db.exec(
      `PRAGMA foreign_keys=ON; CREATE TABLE books(id INTEGER PRIMARY KEY,code TEXT NOT NULL UNIQUE,name TEXT NOT NULL,abbrev TEXT NOT NULL,slug TEXT NOT NULL UNIQUE,chapter_count INTEGER NOT NULL); CREATE TABLE verses(id INTEGER PRIMARY KEY,book_id INTEGER NOT NULL REFERENCES books(id),chapter INTEGER NOT NULL,number INTEGER NOT NULL,text TEXT NOT NULL,UNIQUE(book_id,chapter,number)); CREATE INDEX verses_chapter ON verses(book_id,chapter,number); CREATE TABLE meta(key TEXT PRIMARY KEY,value TEXT NOT NULL); CREATE VIRTUAL TABLE verses_fts USING fts5(text,content='verses',content_rowid='id',tokenize='unicode61 remove_diacritics 2'); BEGIN;`,
    );
    const insertBook = db.prepare('INSERT INTO books VALUES(?,?,?,?,?,?)');
    const insertVerse = db.prepare('INSERT INTO verses VALUES(?,?,?,?,?)');
    for (const book of books) {
      insertBook.run(
        book.id,
        book.code,
        book.name,
        book.abbrev,
        slugify(book.name),
        Math.max(...book.chapters.map((c) => c.number)),
      );
      for (const chapter of book.chapters)
        for (const verse of chapter.verses) {
          if (/[\uE000\uE001]/u.test(verse.text)) throw new Error('RESERVED_HIGHLIGHT_MARKER');
          insertVerse.run(
            book.id * 1000000 + chapter.number * 1000 + verse.number,
            book.id,
            chapter.number,
            verse.number,
            verse.text,
          );
          verseCount++;
        }
    }
    const insertMeta = db.prepare('INSERT INTO meta VALUES(?,?)');
    insertMeta.run('source_hash', hash);
    insertMeta.run('schema_version', '1');
    insertMeta.run('verse_count', String(verseCount));
    db.exec("INSERT INTO verses_fts(verses_fts) VALUES('rebuild'); COMMIT;");
    const integrity = db.prepare('PRAGMA integrity_check').get();
    if (integrity?.integrity_check !== 'ok') throw new Error('BIBLE_INTEGRITY');
    db.exec("INSERT INTO verses_fts(verses_fts) VALUES('integrity-check'); PRAGMA optimize;");
  } finally {
    db.close();
  }
  await rename(temporary, output);
  const manifest = { schemaVersion: 1, sourceHash: hash, books: books.length, verses: verseCount };
  await writeFile(
    join(dirname(output), 'bible-manifest.json'),
    JSON.stringify(manifest, null, 2) + '\n',
  );
  await mkdir(join(root, 'packages/bible-data/generated'), { recursive: true });
  await writeFile(
    join(root, 'packages/bible-data/generated/server-seed.json'),
    JSON.stringify({ ...manifest, books }),
  );
  return manifest;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(await buildBible());
