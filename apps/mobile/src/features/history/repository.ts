import { and, eq, isNull, inArray, desc } from 'drizzle-orm';
import type { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite/driver';
import * as schema from '../../db/userdata/schema.ts';
export type HistoryEntry = typeof schema.readingHistory.$inferSelect;
export type Ribbon = typeof schema.ribbons.$inferSelect;
export type ReadingPoint = Pick<
  HistoryEntry,
  'bookId' | 'bookName' | 'bookSlug' | 'chapter' | 'verseCount' | 'lastVerse'
>;
export function createHistoryRepository(
  db: ExpoSQLiteDatabase<typeof schema>,
  uuid: () => string,
  now = Date.now,
) {
  let clock = 0;
  const stamp = () => (clock = Math.max(now(), clock + 1));
  const table = schema.readingHistory;
  return {
    exportAll: () => ({
      history: db.select().from(table).all(),
      ribbons: db.select().from(schema.ribbons).all(),
    }),
    list: () =>
      db
        .select()
        .from(table)
        .where(isNull(table.deletedAt))
        .orderBy(desc(table.pinned), desc(table.lastReadAt))
        .all(),
    ribbons: () =>
      db
        .select()
        .from(schema.ribbons)
        .where(isNull(schema.ribbons.deletedAt))
        .orderBy(desc(schema.ribbons.updatedAt))
        .all(),
    record(point: ReadingPoint, visit: boolean, seconds: number, completed: boolean) {
      if (
        !Number.isSafeInteger(point.lastVerse) ||
        point.lastVerse < 1 ||
        point.lastVerse > point.verseCount ||
        !Number.isFinite(seconds) ||
        seconds < 0
      )
        throw new Error('INVALID_READING_POINT');
      const at = stamp();
      db.transaction((tx) => {
        const old = tx
          .select()
          .from(table)
          .where(and(eq(table.bookId, point.bookId), eq(table.chapter, point.chapter)))
          .get();
        const active = old?.deletedAt === null ? old : undefined;
        const values = {
          ...point,
          lastReadAt: at,
          completedAt: active?.completedAt ?? (completed ? at : null),
          visits: (active?.visits ?? 0) + (visit || !active ? 1 : 0),
          secondsRead: (active?.secondsRead ?? 0) + seconds,
          pinned: active?.pinned ?? false,
          updatedAt: at,
          deletedAt: null,
        };
        if (old)
          tx.update(table)
            .set({ ...values, firstReadAt: active?.firstReadAt ?? at })
            .where(eq(table.id, old.id))
            .run();
        else
          tx.insert(table)
            .values({ ...values, id: uuid(), firstReadAt: at })
            .run();
      });
    },
    pin(id: string, pinned: boolean) {
      db.update(table)
        .set({ pinned, updatedAt: stamp() })
        .where(and(eq(table.id, id), isNull(table.deletedAt)))
        .run();
    },
    remove(ids: string[]) {
      if (!ids.length) return null;
      const at = stamp();
      db.update(table)
        .set({ deletedAt: at, updatedAt: at })
        .where(and(inArray(table.id, ids), isNull(table.deletedAt)))
        .run();
      return { ids, at };
    },
    restore(token: { ids: string[]; at: number }) {
      if (!token.ids.length) return;
      // Uma exclusão mais recente ou a retomada invalida o desfazer antigo.
      db.update(table)
        .set({ deletedAt: null, updatedAt: stamp() })
        .where(and(inArray(table.id, token.ids), eq(table.deletedAt, token.at)))
        .run();
    },
    ribbon(point: Omit<ReadingPoint, 'verseCount' | 'lastVerse'> & { verse: number }) {
      const at = stamp(),
        t = schema.ribbons;
      const old = db.select().from(t).where(eq(t.bookId, point.bookId)).get();
      if (old)
        db.update(t)
          .set({ ...point, updatedAt: at, deletedAt: null })
          .where(eq(t.id, old.id))
          .run();
      else
        db.insert(t)
          .values({ ...point, id: uuid(), updatedAt: at, deletedAt: null })
          .run();
    },
  };
}
export type HistoryRepository = ReturnType<typeof createHistoryRepository>;
