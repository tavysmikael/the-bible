import { z } from 'zod';

export const sourceBookSchema = z.object({
  id: z.number().int().positive(),
  code: z.string().min(1),
  name: z.string().min(1),
  abbrev: z.string().min(1),
  chapters: z
    .array(
      z.object({
        number: z.number().int().positive(),
        verses: z.array(z.object({ number: z.number().int().positive(), text: z.string() })).min(1),
      }),
    )
    .min(1),
});
export const bookSchema = z.object({
  id: z.number().int(),
  code: z.string(),
  name: z.string(),
  abbrev: z.string(),
  slug: z.string(),
  chapterCount: z.number().int(),
});
export const verseSchema = z.object({
  id: z.number().int(),
  bookId: z.number().int(),
  chapter: z.number().int(),
  number: z.number().int(),
  text: z.string(),
});
export const searchHitSchema = verseSchema.extend({
  bookName: z.string(),
  bookSlug: z.string(),
  marked: z.string(),
});
export type SourceBook = z.infer<typeof sourceBookSchema>;
export type Book = z.infer<typeof bookSchema>;
export type Verse = z.infer<typeof verseSchema>;
export type SearchHit = z.infer<typeof searchHitSchema>;
export interface BibleDriver {
  all: (sql: string, params: readonly (string | number)[]) => Promise<unknown[]>;
}
