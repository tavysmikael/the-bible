import { DatabaseSync } from 'node:sqlite';
import { createBibleRepository } from '../src/index.ts';
const db = new DatabaseSync(new URL('../../../apps/mobile/assets/bible.db', import.meta.url));
try {
  db.exec('PRAGMA query_only=ON');
  const repository = createBibleRepository({
    all: (sql, params) => Promise.resolve(db.prepare(sql).all(...params)),
  });
  const catalog = await repository.getBooks();
  const times: number[] = [];
  for (const book of catalog) {
    for (let chapter = 1; chapter <= book.chapterCount; chapter++) {
      const start = performance.now();
      await repository.getChapter(book.id, chapter);
      times.push(performance.now() - start);
    }
  }
  times.sort((a, b) => a - b);
  console.log(
    JSON.stringify(
      {
        runtime: process.version,
        platform: `${process.platform}/${process.arch}`,
        chapters: times.length,
        medianMs: times[Math.floor(times.length / 2)],
        p95Ms: times[Math.floor(times.length * 0.95)],
        maximumMs: times.at(-1),
        scope: 'SQLite Node, consulta e validação Zod; não mede renderização nem aparelho',
      },
      null,
      2,
    ),
  );
} finally {
  db.close();
}
