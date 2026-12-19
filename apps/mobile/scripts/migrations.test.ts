import { fixture } from './sqlite-fixture.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../src/db/generated/migrations.ts';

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
      migrations.journal.entries.length,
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
        ...migrations.migrations,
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
