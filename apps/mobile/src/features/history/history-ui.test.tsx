import { GestureHandlerRootView } from 'react-native-gesture-handler';
import '../../i18n';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import type { HistoryEntry, HistoryRepository } from './repository';
import { HistoryProvider } from './context';
import { ContinueReading, HistoryList } from './history-ui';
import { ProgressScreen } from './progress-screen';
const mockNavigate = jest.fn();
const mockBible = {
  getBooks: () =>
    Promise.resolve([
      { id: 43, code: 'JHN', name: 'João', abbrev: 'Jo', slug: 'joao', chapterCount: 21 },
    ]),
};
jest.mock('expo-router', () => ({ useRouter: () => ({ navigate: mockNavigate }) }));
jest.mock('../../db/bible-provider', () => ({ useBible: () => mockBible }));
function repository() {
  let entries: HistoryEntry[] = [
    {
      id: 'one',
      bookId: 43,
      bookName: 'João',
      bookSlug: 'joao',
      chapter: 3,
      verseCount: 36,
      lastVerse: 16,
      firstReadAt: Date.now(),
      lastReadAt: Date.now(),
      completedAt: null,
      visits: 1,
      secondsRead: 3,
      pinned: false,
      updatedAt: Date.now(),
      deletedAt: null,
    },
  ];
  return {
    exportAll: () => ({ history: entries, ribbons: [] }),
    list: () => entries.filter((e) => e.deletedAt === null),
    ribbons: () => [],
    record: () => undefined,
    pin(id, pinned) {
      entries = entries.map((e) => (e.id === id ? { ...e, pinned } : e));
    },
    remove(ids) {
      entries = entries.map((e) => (ids.includes(e.id) ? { ...e, deletedAt: 1 } : e));
      return { ids, at: 1 };
    },
    restore(token) {
      entries = entries.map((e) => (token.ids.includes(e.id) ? { ...e, deletedAt: null } : e));
    },
    ribbon: () => undefined,
  } satisfies HistoryRepository;
}
it('fixa, apaga e desfaz com atualização imediata do histórico', async () => {
  await render(
    <HistoryProvider repository={repository()}>
      <GestureHandlerRootView>
        <HistoryList />
      </GestureHandlerRootView>
    </HistoryProvider>,
  );
  expect(screen.getByText('Hoje')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Fixar' }));
  expect(screen.getByText('Fixados')).toBeTruthy();
  await fireEvent.press(screen.getAllByRole('button', { name: 'Apagar do histórico' }).at(-1)!);
  await waitFor(() => expect(screen.queryByText('João 3 · v.16')).toBeNull());
  await fireEvent.press(screen.getByRole('button', { name: 'Desfazer' }));
  expect(screen.getByText('João 3 · v.16')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Buscar no histórico'), 'genesis');
  expect(screen.queryByText('João 3 · v.16')).toBeNull();
  await fireEvent.changeText(screen.getByLabelText('Buscar no histórico'), 'joao');
  expect(screen.getByText('João 3 · v.16')).toBeTruthy();
});
it('continuar lendo usa referência tipada do versículo salvo', async () => {
  await render(
    <HistoryProvider repository={repository()}>
      <ContinueReading />
    </HistoryProvider>,
  );
  await fireEvent.press(screen.getByRole('button', { name: /João capítulo 3, versículo 16/ }));
  expect(mockNavigate).toHaveBeenCalledWith({
    pathname: '/bible',
    params: { book: 'joao', chapter: '3', verse: '16' },
  });
});
it('progresso conta somente capítulos concluídos, não visitas', async () => {
  const r = repository();
  r.list = () => [{ ...repository().list()[0]!, completedAt: Date.now(), visits: 99 }];
  await render(
    <HistoryProvider repository={r}>
      <ProgressScreen />
    </HistoryProvider>,
  );
  expect(await screen.findByText('5% · 1 de 21 capítulos concluídos')).toBeTruthy();
  expect(screen.getByText('1 de 21 capítulos concluídos · 3 segundos de leitura.')).toBeTruthy();
});
