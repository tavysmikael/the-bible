import type { StudyEntry } from './repository.ts';
import type { HistoryEntry, Ribbon } from '../history/repository.ts';
export function createExport(
  input: { study: StudyEntry[]; history: HistoryEntry[]; ribbons: Ribbon[]; preferences: unknown },
  now = new Date(),
) {
  return { format: 'biblia-de-bolso', version: 1, exportedAt: now.toISOString(), data: input };
}
