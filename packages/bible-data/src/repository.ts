import { bookSchema, verseSchema, searchHitSchema, type BibleDriver } from './model.ts';
import { parseReference, slugify } from './index.ts';
const verseColumns = 'v.id, v.book_id AS bookId, v.chapter, v.number, v.text';
export function createBibleRepository(driver: BibleDriver) {
  const all = (sql: string, params: readonly (string | number)[] = []) => driver.all(sql, params);
  const books = async () =>
    (
      await all(
        'SELECT id,code,name,abbrev,slug,chapter_count AS chapterCount FROM books ORDER BY id',
      )
    ).map((row) => bookSchema.parse(row));
  const chapter = async (bookId: number, chapter: number) =>
    (
      await all(
        `SELECT ${verseColumns} FROM verses v WHERE book_id=? AND chapter=? ORDER BY number`,
        [bookId, chapter],
      )
    ).map((row) => verseSchema.parse(row));
  return {
    getBooks: books,
    getChapter: chapter,
    async getVerse(bookId: number, chapter: number, number: number) {
      const row = (
        await all(
          `SELECT ${verseColumns} FROM verses v WHERE book_id=? AND chapter=? AND number=?`,
          [bookId, chapter, number],
        )
      )[0];
      return row ? verseSchema.parse(row) : null;
    },
    async getChapterCount(bookId: number) {
      return (await books()).find((book) => book.id === bookId)?.chapterCount ?? 0;
    },
    async resolveReference(input: string) {
      const ref = parseReference(input);
      if (!ref) return null;
      const normalized = slugify(ref.bookName).replaceAll('.', '');
      const catalog = await books();
      const exact = (value: string) => value.normalize('NFC').toLowerCase().replaceAll('.', '');
      const needle = exact(ref.bookName);
      // Jo (João) e Jó não são a mesma abreviação. Tentar grafia exata antes de remover acentos.
      const book =
        catalog.find((b) => exact(b.abbrev) === needle) ??
        catalog.find((b) => exact(b.name) === needle || exact(b.code) === needle) ??
        catalog.find((b) => slugify(b.name) === normalized);
      if (!book || ref.chapter > book.chapterCount) return null;
      const verses = await chapter(book.id, ref.chapter);
      if (
        !verses.length ||
        (ref.verse !== undefined && !verses.some((v) => v.number === ref.verse))
      )
        return null;
      return { book, chapter: ref.chapter, verse: ref.verse ?? verses[0]?.number ?? 1 };
    },
    async search(input: string, page = 0) {
      const terms =
        input
          .normalize('NFC')
          .match(/[\p{L}\p{N}]+/gu)
          ?.slice(0, 12) ?? [];
      if (
        !terms.length ||
        input.length > 300 ||
        !Number.isSafeInteger(page) ||
        page < 0 ||
        page > 1000
      )
        return [];
      // MATCH tem sua própria linguagem: cada termo é citado além do bind SQL.
      const query = terms.map((word) => `"${word.replaceAll('"', '""')}"`).join(' AND ');
      const rows = await all(
        `SELECT ${verseColumns},b.name AS bookName,b.slug AS bookSlug,highlight(verses_fts,0,char(57344),char(57345)) AS marked FROM verses_fts JOIN verses v ON v.id=verses_fts.rowid JOIN books b ON b.id=v.book_id WHERE verses_fts MATCH ? ORDER BY rank,v.id LIMIT 40 OFFSET ?`,
        [query, page * 40],
      );
      return rows.map((row) => searchHitSchema.parse(row));
    },
  };
}
export type BibleRepository = ReturnType<typeof createBibleRepository>;
export function highlightedParts(text: string): { text: string; highlighted: boolean }[] {
  return text
    .split(/([\uE000\uE001])/u)
    .reduce<{ parts: { text: string; highlighted: boolean }[]; marked: boolean }>(
      (state, part) => {
        if (part === '\uE000') state.marked = true;
        else if (part === '\uE001') state.marked = false;
        else if (part) state.parts.push({ text: part, highlighted: state.marked });
        return state;
      },
      { parts: [], marked: false },
    ).parts;
}
