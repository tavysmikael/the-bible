import type { HistoryEntry } from './repository.ts';
export type HistoryGroup = 'pinnedHistory' | 'today' | 'yesterday' | 'lastSevenDays' | 'older';
export function dateGroup(time: number, now: number): Exclude<HistoryGroup, 'pinnedHistory'> {
  const date = new Date(now);
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const yesterday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1).getTime();
  const week = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 6).getTime();
  return time >= today
    ? 'today'
    : time >= yesterday
      ? 'yesterday'
      : time >= week
        ? 'lastSevenDays'
        : 'older';
}
export function groupHistory(entries: HistoryEntry[], query = '', now = Date.now()) {
  const normalize = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('pt-BR');
  const needle = normalize(query.trim());
  const keys: HistoryGroup[] = ['pinnedHistory', 'today', 'yesterday', 'lastSevenDays', 'older'];
  return keys
    .map((key) => ({
      key,
      entries: entries.filter(
        (item) =>
          (item.pinned ? 'pinnedHistory' : dateGroup(item.lastReadAt, now)) === key &&
          normalize(`${item.bookName} ${item.chapter} ${item.lastVerse}`).includes(needle),
      ),
    }))
    .filter((group) => group.entries.length);
}
export function readingHref(entry: Pick<HistoryEntry, 'bookSlug' | 'chapter' | 'lastVerse'>) {
  return {
    pathname: '/bible' as const,
    params: {
      book: entry.bookSlug,
      chapter: String(entry.chapter),
      verse: String(entry.lastVerse),
    },
  };
}
