import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtemp, readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildBible } from '../scripts/build-bible.ts';
import {
  createBibleRepository,
  highlightedParts,
  sourceBookSchema,
  slugify,
} from '../src/index.ts';
let db: DatabaseSync;
const repository = createBibleRepository({
  all: (sql, params) => Promise.resolve(db.prepare(sql).all(...params)),
});
before(async () => {
  const directory = await mkdtemp(join(tmpdir(), 'biblia-sqlite-'));
  const result = await buildBible(join(directory, 'bible.db'));
  assert.equal(result.books, 66);
  db = new DatabaseSync(join(directory, 'bible.db'));
});
after(() => db.close());
void test('cada versículo, capítulo e slug corresponde à fonte JSON preservada', async () => {
  const source = new URL('../data/', import.meta.url);
  const books = await repository.getBooks();
  assert.equal(books.length, 66);
  let count = 0;
  for (const file of (await readdir(source)).filter((f) => f.endsWith('.json'))) {
    const book = sourceBookSchema.parse(
      JSON.parse(await readFile(new URL(file, source), 'utf8')) as unknown,
    );
    assert.equal(books.find((b) => b.id === book.id)?.slug, slugify(book.name));
    for (const chapter of book.chapters) {
      const actual = await repository.getChapter(book.id, chapter.number);
      assert.deepEqual(
        actual.map(({ number, text }) => ({ number, text })),
        chapter.verses,
      );
      count += actual.length;
    }
  }
  assert.equal(count, 31102);
});
void test('FTS5 busca sem acentos e realça termos sem HTML', async () => {
  const results = await repository.search('graca');
  assert.ok(results.length > 0);
  assert.deepEqual(
    results.map((v) => v.id),
    (await repository.search('graça')).map((v) => v.id),
  );
  assert.ok(results.some((row) => highlightedParts(row.marked).some((part) => part.highlighted)));
  assert.deepEqual(highlightedParts('<script>'), [{ text: '<script>', highlighted: false }]);
});
void test('referências resolvem nomes e abreviações e rejeitam posições inexistentes', async () => {
  assert.equal((await repository.resolveReference('João 3:16'))?.verse, 16);
  assert.equal((await repository.resolveReference('jo 3'))?.book.id, 43);
  assert.equal((await repository.resolveReference('Jó 3'))?.book.id, 18);
  assert.equal(await repository.resolveReference('João 900:16'), null);
  assert.equal(await repository.resolveReference('João 3:999'), null);
});
void test('busca limita página e entradas especiais não executam SQL', async () => {
  assert.deepEqual(await repository.search('" OR * - :'), []);
  assert.deepEqual(await repository.search('a'.repeat(301)), []);
  assert.deepEqual(await repository.search('Deus', -1), []);
  const ids = (await repository.search('Deus')).map((v) => v.id);
  assert.ok(ids.length <= 40);
  assert.ok((await repository.search('Deus', 1)).every((v) => !ids.includes(v.id)));
  await repository.search("'); DROP TABLE books; --");
  assert.equal((await repository.getBooks()).length, 66);
});
void test('query_only impede escrita na conexão de leitura', () => {
  db.exec('PRAGMA query_only=ON');
  assert.throws(() => db.prepare('UPDATE books SET name=? WHERE id=1').run('changed'), /readonly/u);
});
