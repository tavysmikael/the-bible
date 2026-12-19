import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite/driver';
import * as schema from '../src/db/userdata/schema.ts';
export function fixture() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(
    "CREATE TABLE storage (key TEXT PRIMARY KEY, value TEXT); INSERT INTO storage VALUES ('preferences', 'preserved');",
  );
  // A ponte reproduz apenas a API síncrona usada pelo driver Expo; SQL e transações são reais.
  const client = {
    prepareSync(sql: string) {
      return {
        executeSync(params: SQLInputValue[]) {
          const stmt = sqlite.prepare(sql);
          if (stmt.columns().length) {
            const rows = stmt.all(...params);
            return { getAllSync: () => rows, getFirstSync: () => rows[0] ?? null };
          }
          const result = stmt.run(...params);
          return { changes: result.changes, lastInsertRowId: result.lastInsertRowid };
        },
        executeForRawResultSync(params: SQLInputValue[]) {
          const stmt = sqlite.prepare(sql);
          stmt.setReturnArrays(true);
          const rows = stmt.all(...params);
          return { getAllSync: () => rows };
        },
      };
    },
  };
  return { sqlite, db: drizzle(client as unknown as SQLiteDatabase, { schema }) };
}
