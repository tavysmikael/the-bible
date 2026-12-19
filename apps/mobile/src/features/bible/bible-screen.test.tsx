import { FlatList } from 'react-native';
jest.mock('expo-router/drawer', () => ({ useDrawerStatus: () => 'closed' }));
import { defaultPreferences } from '../../stores/preferences-store';
import { ThemeProvider } from '../../design-system/theme-provider';
import '../../i18n';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { BibleScreen } from './bible-screen';

const mockBook = {
  id: 43,
  code: 'JHN',
  name: 'João',
  abbrev: 'Jo',
  slug: 'joao',
  chapterCount: 21,
};
const mockVerse = {
  id: 43003016,
  bookId: 43,
  chapter: 3,
  number: 16,
  text: 'Porque Deus amou o mundo',
};
const mockRepository = {
  getBooks: jest.fn(() => Promise.resolve([mockBook])),
  getChapter: jest.fn(() => Promise.resolve([mockVerse])),
  search: jest.fn(() =>
    Promise.resolve([
      {
        ...mockVerse,
        bookName: 'João',
        bookSlug: 'joao',
        marked: 'Porque \uE000Deus\uE001 amou o mundo',
      },
    ]),
  ),
  resolveReference: jest.fn(() => Promise.resolve({ book: mockBook, chapter: 3, verse: 16 })),
};
const mockSetParams = jest.fn();
const mockRouter = { setParams: mockSetParams };
let mockParams: { book?: string; chapter?: string; verse?: string } = {};
jest.mock('../../db/bible-provider', () => ({ useBible: () => mockRepository }));
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useLocalSearchParams: () => mockParams,
  useFocusEffect: () => undefined,
}));
beforeEach(() => {
  jest.clearAllMocks();
  mockParams = {};
});
it('abre uma referência pela camada local e exibe o texto do versículo', async () => {
  await render(<BibleScreen />);
  expect(await screen.findByText('João')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Buscar na Bíblia'), 'João 3:16');
  await fireEvent.press(screen.getByRole('button', { name: 'Abrir referência' }));
  await waitFor(() => expect(mockRepository.resolveReference).toHaveBeenCalledWith('João 3:16'));
  expect(
    await screen.findByLabelText('João, capítulo 3, versículo 16. Porque Deus amou o mundo'),
  ).toBeTruthy();
  expect(mockSetParams).toHaveBeenCalledWith({ book: 'joao', chapter: '3', verse: '16' });
});
it('busca texto com debounce, destaca e abre o resultado no leitor', async () => {
  await render(<BibleScreen />);
  await screen.findByText('João');
  await fireEvent.changeText(screen.getByLabelText('Buscar na Bíblia'), 'Deus');
  const hit = await screen.findByRole('button', { name: 'João 3:16' });
  expect(mockRepository.search).toHaveBeenCalledWith('Deus', 0);
  await fireEvent.press(hit);
  await waitFor(() => expect(mockRepository.getChapter).toHaveBeenCalledWith(43, 3));
  expect(
    await screen.findByLabelText('João, capítulo 3, versículo 16. Porque Deus amou o mundo'),
  ).toBeTruthy();
});
it('falha de consulta é recuperável sem depender da rede', async () => {
  mockRepository.getBooks.mockRejectedValueOnce(new Error('database unavailable'));
  await render(<BibleScreen />);
  expect(await screen.findByRole('alert')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
  expect(await screen.findByText('João')).toBeTruthy();
});

it.each([16, 30])('retoma versículo pelo índice com fonte %i', async (fontSize) => {
  const scroll = jest
    .spyOn(FlatList.prototype as FlatList<unknown>, 'scrollToIndex')
    .mockImplementation(() => undefined);
  try {
    mockParams = { book: 'joao', chapter: '3', verse: '16' };
    mockRepository.getChapter.mockResolvedValueOnce(
      Array.from({ length: 36 }, (_, index) => ({
        ...mockVerse,
        id: 43003001 + index,
        number: index + 1,
        text: index === 15 ? mockVerse.text : 'Versículo de teste',
      })),
    );
    await render(
      <ThemeProvider preferences={{ ...defaultPreferences, fontSize }}>
        <BibleScreen />
      </ThemeProvider>,
    );
    expect(
      await screen.findByLabelText('João, capítulo 3, versículo 16. Porque Deus amou o mundo'),
    ).toBeTruthy();
    await waitFor(() =>
      expect(scroll).toHaveBeenCalledWith({ index: 16, animated: false, viewPosition: 0 }),
    );
    expect(mockSetParams).toHaveBeenCalledWith({ book: 'joao', chapter: '3', verse: '16' });
  } finally {
    scroll.mockRestore();
  }
});
