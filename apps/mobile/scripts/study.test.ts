import { test } from 'node:test';
import assert from 'node:assert/strict';
import { v7, version } from 'uuid';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../src/db/generated/migrations.ts';
import { fixture } from './sqlite-fixture.ts';
import { createStudyRepository } from '../src/features/study/repository.ts';
import { filterStudy, highlightColors } from '../src/features/study/highlights.ts';
import { createExport } from '../src/features/study/export-model.ts';
import { createStudyStore } from '../src/features/study/store.ts';
const point = {
  bookId: 43,
  bookName: 'João',
  bookSlug: 'joao',
  chapter: 3,
  verse: 16,
  verseText: 'Porque Deus amou o mundo',
};
async function setup() {
  const f = fixture();
  await migrate(f.db, migrations);
  return { ...f, repository: createStudyRepository(f.db, () => v7()) };
}
void test('edição preserva favorito, cor e identidade; remoção final cria tombstone', async () => {
  const { sqlite, repository: r } = await setup();
  try {
    r.toggleFavorite(point);
    const id = r.list()[0]?.id;
    assert.ok(id);
    assert.equal(version(id), 7);
    r.highlight(point, 'rose');
    r.note(point, 'Minha reflexão');
    assert.equal(r.list().length, 1);
    assert.equal(r.list()[0]?.id, id);
    assert.equal(r.list()[0]?.favorite, true);
    assert.equal(r.list()[0]?.highlight, 'rose');
    r.toggleFavorite(point);
    assert.equal(r.list().length, 1);
    r.highlight(point, null);
    assert.equal(r.list()[0]?.note, 'Minha reflexão');
    r.note(point, '');
    assert.equal(r.list().length, 0);
    assert.ok(r.all()[0]?.deletedAt);
    r.toggleFavorite(point);
    assert.equal(r.list()[0]?.id, id);
    assert.equal(r.list()[0]?.note, '');
    assert.equal(r.list()[0]?.deletedAt, null);
  } finally {
    sqlite.close();
  }
});
void test('nota acima do limite não substitui o conteúdo salvo', async () => {
  const { sqlite, repository: r } = await setup();
  try {
    r.note(point, 'Preservar');
    assert.throws(() => r.note(point, 'x'.repeat(10001)), /NOTE_TOO_LONG/);
    assert.equal(r.list()[0]?.note, 'Preservar');
  } finally {
    sqlite.close();
  }
});
void test('filtros e busca sem acentos incluem anotações', async () => {
  const { sqlite, repository: r } = await setup();
  try {
    r.toggleFavorite(point);
    r.note(point, 'Reflexão sobre graça');
    const entries = r.list();
    assert.equal(filterStudy(entries, 'favorites', 'joao').length, 1);
    assert.equal(filterStudy(entries, 'notes', 'graca').length, 1);
    assert.equal(filterStudy(entries, 'highlights', '').length, 0);
    r.highlight(point, 'blue');
    assert.equal(filterStudy(r.list(), 'highlights', '').length, 1);
  } finally {
    sqlite.close();
  }
});
void test('exportação inclui tombstones, texto e notas em formato versionado', async () => {
  const { sqlite, repository: r } = await setup();
  try {
    r.note(point, 'Reflexão');
    r.toggleFavorite({ ...point, verse: 17 });
    r.toggleFavorite({ ...point, verse: 17 });
    const data = createExport(
      { study: r.all(), history: [], ribbons: [], preferences: { theme: 'dark' } },
      new Date('2026-12-19T12:00:00Z'),
    );
    assert.equal(data.version, 1);
    assert.ok(data.data.study.some((e) => e.deletedAt !== null));
    assert.equal(data.format, 'biblia-de-bolso');
    assert.equal(data.data.study[0]?.note, 'Reflexão');
    assert.equal(data.exportedAt, '2026-12-19T12:00:00.000Z');
    assert.deepEqual(JSON.parse(JSON.stringify(data)) as unknown, data);
    const store = createStudyStore({
      ...r,
      note() {
        throw Error('disk');
      },
    });
    store.note(point, 'Pendente');
    assert.throws(() => store.exportEntries(), /UNSAVED_STUDY/);
  } finally {
    sqlite.close();
  }
});
function luminance(hex: string) {
  const channels = [1, 3, 5].map((start) => {
    const v = parseInt(hex.slice(start, start + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return (channels[0] ?? 0) * 0.2126 + (channels[1] ?? 0) * 0.7152 + (channels[2] ?? 0) * 0.0722;
}
void test('texto mantém contraste mínimo nas quatro cores dos três temas', () => {
  const foreground = { light: '#2b2620', dark: '#f5f0e5', parchment: '#382a1b' };
  for (const name of ['light', 'dark', 'parchment'] as const)
    for (const color of Object.values(highlightColors[name])) {
      const a = luminance(foreground[name]),
        b = luminance(color);
      assert.ok((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5, `${name}/${color}`);
    }
});
