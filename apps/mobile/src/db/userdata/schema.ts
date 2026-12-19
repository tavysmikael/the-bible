import { sqliteTable, text, integer, real, uniqueIndex } from 'drizzle-orm/sqlite-core';
export const appMeta = sqliteTable('app_meta', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});
export const readingHistory = sqliteTable(
  'reading_history',
  {
    id: text('id').primaryKey(),
    bookId: integer('book_id').notNull(),
    bookName: text('book_name').notNull(),
    bookSlug: text('book_slug').notNull(),
    chapter: integer('chapter').notNull(),
    verseCount: integer('verse_count').notNull(),
    lastVerse: integer('last_verse').notNull(),
    firstReadAt: integer('first_read_at').notNull(),
    lastReadAt: integer('last_read_at').notNull(),
    completedAt: integer('completed_at'),
    visits: integer('visits').notNull(),
    secondsRead: real('seconds_read').notNull(),
    pinned: integer('pinned', { mode: 'boolean' }).notNull().default(false),
    updatedAt: integer('updated_at').notNull(),
    deletedAt: integer('deleted_at'),
  },
  (table) => [uniqueIndex('reading_history_chapter').on(table.bookId, table.chapter)],
);
export const ribbons = sqliteTable(
  'ribbons',
  {
    id: text('id').primaryKey(),
    bookId: integer('book_id').notNull(),
    bookName: text('book_name').notNull(),
    bookSlug: text('book_slug').notNull(),
    chapter: integer('chapter').notNull(),
    verse: integer('verse').notNull(),
    updatedAt: integer('updated_at').notNull(),
    deletedAt: integer('deleted_at'),
  },
  (table) => [uniqueIndex('ribbons_book').on(table.bookId)],
);

export const verseStudy = sqliteTable(
  'verse_study',
  {
    id: text('id').primaryKey(),
    bookId: integer('book_id').notNull(),
    bookName: text('book_name').notNull(),
    bookSlug: text('book_slug').notNull(),
    chapter: integer('chapter').notNull(),
    verse: integer('verse').notNull(),
    verseText: text('verse_text').notNull(),
    favorite: integer('favorite', { mode: 'boolean' }).notNull().default(false),
    highlight: text('highlight', { enum: ['amber', 'rose', 'sage', 'blue'] }),
    note: text('note').notNull().default(''),
    updatedAt: integer('updated_at').notNull(),
    deletedAt: integer('deleted_at'),
  },
  (table) => [uniqueIndex('verse_study_reference').on(table.bookId, table.chapter, table.verse)],
);
