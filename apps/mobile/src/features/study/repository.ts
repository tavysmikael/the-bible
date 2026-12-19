import { and, eq, isNull, desc } from 'drizzle-orm';
import type { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite/driver';
import * as schema from '../../db/userdata/schema.ts';
export type StudyEntry = typeof schema.verseStudy.$inferSelect;
export type Highlight = NonNullable<StudyEntry['highlight']>;
export type StudyPoint = Pick<
  StudyEntry,
  'bookId' | 'bookName' | 'bookSlug' | 'chapter' | 'verse' | 'verseText'
>;
export function createStudyRepository(
  db: ExpoSQLiteDatabase<typeof schema>,
  uuid: () => string,
  now = Date.now,
) {
  const table = schema.verseStudy;
  let clock = 0;
  function change(
    point: StudyPoint,
    patch: (
      old: Pick<StudyEntry, 'favorite' | 'highlight' | 'note'>,
    ) => Partial<Pick<StudyEntry, 'favorite' | 'highlight' | 'note'>>,
  ) {
    db.transaction((tx) => {
      const old = tx
        .select()
        .from(table)
        .where(
          and(
            eq(table.bookId, point.bookId),
            eq(table.chapter, point.chapter),
            eq(table.verse, point.verse),
          ),
        )
        .get();
      const active = old?.deletedAt === null ? old : undefined;
      const previous = {
        favorite: active?.favorite ?? false,
        highlight: active?.highlight ?? null,
        note: active?.note ?? '',
      };
      const value = { ...previous, ...patch(previous) };
      if (value.note.length > 10000) throw Error('NOTE_TOO_LONG');
      const empty = !value.favorite && !value.highlight && !value.note.trim();
      if (empty && !old) return;
      const at = (clock = Math.max(now(), clock + 1, (old?.updatedAt ?? 0) + 1));
      const data = { ...point, ...value, updatedAt: at, deletedAt: empty ? at : null };
      if (old) tx.update(table).set(data).where(eq(table.id, old.id)).run();
      else
        tx.insert(table)
          .values({ ...data, id: uuid() })
          .run();
    });
  }
  return {
    list: () =>
      db.select().from(table).where(isNull(table.deletedAt)).orderBy(desc(table.updatedAt)).all(),
    all: () => db.select().from(table).all(),
    toggleFavorite(point: StudyPoint) {
      change(point, (old) => ({ favorite: !old.favorite }));
    },
    highlight(point: StudyPoint, color: Highlight | null) {
      change(point, () => ({ highlight: color }));
    },
    note(point: StudyPoint, text: string) {
      change(point, () => ({ note: text }));
    },
  };
}
export type StudyRepository = ReturnType<typeof createStudyRepository>;
