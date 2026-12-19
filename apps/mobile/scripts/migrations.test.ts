import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite/driver';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../src/db/generated/migrations.ts';

function fixture() {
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
  return { sqlite, db: drizzle(client as unknown as SQLiteDatabase) };
}
void test('migrador oficial é repetível e preserva preferências existentes', async () => {
  const { sqlite, db } = fixture();
  try {
    await migrate(db, migrations);
    await migrate(db, migrations);
    assert.equal(sqlite.prepare('SELECT value FROM storage').get()?.value, 'preserved');
    assert.equal(
      sqlite.prepare('SELECT value FROM app_meta WHERE key=?').get('format')?.value,
      '1',
    );
    assert.equal(
      sqlite.prepare('SELECT COUNT(*) AS count FROM __drizzle_migrations').get()?.count,
      1,
    );
  } finally {
    sqlite.close();
  }
});
void test('falha na migração reverte DDL e mantém dados anteriores', async () => {
  const { sqlite, db } = fixture();
  try {
    const broken = {
      ...migrations,
      migrations: {
        m0000: migrations.migrations.m0000 + '\n--> statement-breakpoint\nINVALID SQL',
      },
    };
    await assert.rejects(migrate(db, broken));
    assert.equal(
      sqlite.prepare("SELECT name FROM sqlite_master WHERE name='app_meta'").get(),
      undefined,
    );
    assert.equal(sqlite.prepare('SELECT value FROM storage').get()?.value, 'preserved');
    await migrate(db, migrations);
    assert.equal(sqlite.prepare('SELECT value FROM app_meta').get()?.value, '1');
  } finally {
    sqlite.close();
  }
});
