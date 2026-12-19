import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
// Infraestrutura do banco, não registros de leitura: estes entram na Fase 3.
export const appMeta = sqliteTable('app_meta', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});
