import { openDatabaseAsync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../generated/migrations';
import * as schema from './schema';
export async function initializeUserdata() {
  const sqlite = await openDatabaseAsync('userdata.db');
  await sqlite.execAsync('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;');
  const db = drizzle(sqlite, { schema });
  await migrate(db, migrations);
  return db;
}
