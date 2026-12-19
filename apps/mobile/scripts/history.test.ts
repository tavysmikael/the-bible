import { test } from 'node:test';
import assert from 'node:assert/strict';
import { v7, version } from 'uuid';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../src/db/generated/migrations.ts';
import { fixture } from './sqlite-fixture.ts';
import { createHistoryRepository } from '../src/features/history/repository.ts';
import { createHistoryStore } from '../src/features/history/store.ts';
import { dateGroup, groupHistory, readingHref } from '../src/features/history/grouping.ts';
const point = {
  bookId: 43,
  bookName: 'João',
  bookSlug: 'joao',
  chapter: 3,
  verseCount: 36,
  lastVerse: 16,
};
async function setup() {
  const f = fixture();
  await migrate(f.db, migrations);
  return { ...f, repository: createHistoryRepository(f.db, () => v7()) };
}
void test('upsert único preserva identidade e acumula visita, tempo e conclusão', async () => {
  const { sqlite, repository: r } = await setup();
  try {
    r.record(point, true, 0, false);
    const first = r.list()[0];
    assert.ok(first);
    assert.equal(version(first.id), 7);
    r.record({ ...point, lastVerse: 36 }, false, 2, true);
    r.record({ ...point, lastVerse: 20 }, true, 3, false);
    const current = r.list()[0];
    assert.ok(current);
    assert.equal(r.list().length, 1);
    assert.equal(current.id, first.id);
    assert.equal(current.firstReadAt, first.firstReadAt);
    assert.equal(current.visits, 2);
    assert.equal(current.secondsRead, 5);
    assert.equal(current.lastVerse, 20);
    assert.ok(current.completedAt);
    assert.ok(current.updatedAt > first.updatedAt);
  } finally {
    sqlite.close();
  }
});
void test('pin, exclusão lógica e desfazer não sobrescrevem leitura posterior', async () => {
  const { sqlite, repository: r } = await setup();
  try {
    r.record(point, true, 1, false);
    const first = r.list()[0];
    assert.ok(first);
    r.pin(first.id, true);
    assert.equal(r.list()[0]?.pinned, true);
    const token = r.remove([first.id]);
    assert.ok(token);
    assert.equal(r.list().length, 0);
    r.restore(token);
    assert.equal(r.list().length, 1);
    const stale = r.remove([first.id]);
    assert.ok(stale);
    r.record({ ...point, lastVerse: 25 }, true, 0, false);
    r.restore(stale);
    assert.equal(r.list()[0]?.lastVerse, 25);
    assert.equal(r.list()[0]?.visits, 1);
    assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM reading_history').get()?.count, 1);
  } finally {
    sqlite.close();
  }
});
void test('uma fita por livro mantém UUID e atualiza referência', async () => {
  const { sqlite, repository: r } = await setup();
  try {
    r.ribbon({ ...point, verse: 16 });
    const first = r.ribbons()[0];
    assert.ok(first);
    r.ribbon({ ...point, chapter: 4, verse: 5 });
    assert.equal(r.ribbons().length, 1);
    assert.equal(r.ribbons()[0]?.id, first.id);
    assert.equal(r.ribbons()[0]?.verse, 5);
    assert.equal(version(first.id), 7);
  } finally {
    sqlite.close();
  }
});
void test('fila recupera erro e pausa descarta leituras ainda não gravadas', async () => {
  const { sqlite, repository: r } = await setup();
  try {
    let fail = true;
    const store = createHistoryStore({
      ...r,
      record(...args) {
        if (fail) throw Error('disk');
        r.record(...args);
      },
    });
    store.record(point, true, 0, false);
    store.record({ ...point, lastVerse: 18 }, false, 2, false);
    assert.equal(store.getSnapshot().error, true);
    fail = false;
    store.retry();
    assert.equal(store.getSnapshot().entries[0]?.lastVerse, 18);
    assert.equal(store.getSnapshot().entries[0]?.secondsRead, 2);
    fail = true;
    store.record({ ...point, lastVerse: 20 }, false, 3, false);
    store.setPaused(true);
    fail = false;
    store.retry();
    assert.equal(store.getSnapshot().entries[0]?.lastVerse, 18);
    store.record({ ...point, lastVerse: 22 }, false, 4, false);
    assert.equal(r.list()[0]?.lastVerse, 18);
  } finally {
    sqlite.close();
  }
});
void test('agrupamento usa calendário local e busca ignora acentos', async () => {
  const { sqlite, repository: r } = await setup();
  try {
    r.record(point, true, 0, false);
    const first = r.list()[0];
    assert.ok(first);
    const now = new Date(2026, 11, 19, 12).getTime();
    const yesterday = new Date(2026, 11, 18, 23).getTime();
    assert.equal(dateGroup(now, now), 'today');
    assert.equal(dateGroup(yesterday, now), 'yesterday');
    assert.equal(dateGroup(new Date(2026, 11, 14).getTime(), now), 'lastSevenDays');
    assert.equal(dateGroup(new Date(2026, 11, 12).getTime(), now), 'older');
    const grouped = groupHistory([{ ...first, lastReadAt: yesterday }], 'joao', now);
    assert.equal(grouped[0]?.key, 'yesterday');
    assert.equal(grouped[0]?.entries[0]?.id, first.id);
    assert.deepEqual(readingHref(first), {
      pathname: '/bible',
      params: { book: 'joao', chapter: '3', verse: '16' },
    });
  } finally {
    sqlite.close();
  }
});
