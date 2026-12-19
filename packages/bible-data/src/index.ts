export interface BibleReference {
  bookName: string;
  chapter: number;
  verse?: number;
}

export function parseReference(input: string): BibleReference | null {
  const normalized = input.trim().replace(/[,:]/g, ' ').replace(/\s+/g, ' ');
  const match = /^(.+?)\s+(\d+)(?:\s+(\d+))?$/.exec(normalized);
  if (!match?.[1] || !match[2]) return null;
  const chapter = Number(match[2]);
  const verse = match[3] ? Number(match[3]) : undefined;
  if (!Number.isSafeInteger(chapter) || chapter < 1) return null;
  if (verse !== undefined && (!Number.isSafeInteger(verse) || verse < 1)) return null;
  return { bookName: match[1].trim(), chapter, ...(verse === undefined ? {} : { verse }) };
}

// Preserve the seed's slug algorithm: existing book links must keep working.
export function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '-');
}

export * from './model.ts';
export * from './repository.ts';
