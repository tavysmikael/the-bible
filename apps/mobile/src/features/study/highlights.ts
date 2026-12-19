import type { Highlight, StudyEntry } from './repository.ts';
export const highlightColors = {
  light: { amber: '#f5e4a4', rose: '#f4d5dc', sage: '#dce8ce', blue: '#d7e7f5' },
  dark: { amber: '#5c481c', rose: '#5f3540', sage: '#314b35', blue: '#2b445e' },
  parchment: { amber: '#f5e4a4', rose: '#f4d5dc', sage: '#dce8ce', blue: '#d7e7f5' },
} satisfies Record<string, Record<Highlight, string>>;
export type StudyFilter = 'all' | 'favorites' | 'highlights' | 'notes';
export function filterStudy(entries: StudyEntry[], filter: StudyFilter, query: string) {
  const normalize = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('pt-BR');
  const needle = normalize(query.trim());
  return entries.filter(
    (e) =>
      (filter === 'all' ||
        (filter === 'favorites' && e.favorite) ||
        (filter === 'highlights' && e.highlight !== null) ||
        (filter === 'notes' && Boolean(e.note.trim()))) &&
      normalize(`${e.bookName} ${e.chapter}:${e.verse} ${e.verseText} ${e.note}`).includes(needle),
  );
}
