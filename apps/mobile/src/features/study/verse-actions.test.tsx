import '../../i18n';
import { render, screen, fireEvent } from '@testing-library/react-native';
import * as Clipboard from 'expo-clipboard';
import { VerseActions } from './verse-actions';
import { StudyProvider } from './context';
import type { StudyEntry, StudyRepository } from './repository';
const point = {
  bookId: 43,
  bookName: 'João',
  bookSlug: 'joao',
  chapter: 3,
  verse: 16,
  verseText: 'Porque Deus amou o mundo',
};
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(() => Promise.resolve()) }));
function repository() {
  let rows: StudyEntry[] = [
    {
      ...point,
      id: 'one',
      favorite: false,
      highlight: null,
      note: 'Original',
      updatedAt: 1,
      deletedAt: null,
    },
  ];
  const update = (value: Partial<StudyEntry>) => {
    rows = rows.map((row) => ({ ...row, ...value }));
  };
  return {
    list: () => rows,
    all: () => rows,
    toggleFavorite: () => update({ favorite: !rows[0]?.favorite }),
    highlight: (_point, color) => update({ highlight: color }),
    note: (_point, text) => update({ note: text }),
  } satisfies StudyRepository;
}
it('salva anotação e mantém favoritos/destaques ao editar', async () => {
  const r = repository(),
    close = jest.fn();
  await render(
    <StudyProvider repository={r}>
      <VerseActions point={point} onClose={close} />
    </StudyProvider>,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Favoritar' }));
  expect(screen.getByRole('button', { name: 'Remover favorito' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Rosa' }));
  expect(screen.getByRole('button', { name: 'Rosa', selected: true })).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Minha anotação'), 'Minha reflexão');
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar anotação' }));
  expect(r.list()[0]).toMatchObject({ favorite: true, highlight: 'rose', note: 'Minha reflexão' });
  expect(close).toHaveBeenCalled();
});
it('cancelar não grava o rascunho e copiar inclui atribuição', async () => {
  const r = repository(),
    close = jest.fn();
  await render(
    <StudyProvider repository={r}>
      <VerseActions point={point} onClose={close} />
    </StudyProvider>,
  );
  await fireEvent.changeText(screen.getByLabelText('Minha anotação'), 'Descartar');
  await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));
  expect(r.list()[0]?.note).toBe('Original');
  await fireEvent.press(screen.getByRole('button', { name: 'Copiar texto' }));
  expect(Clipboard.setStringAsync).toHaveBeenCalledWith(
    expect.stringContaining('Diego Santos, Mario Sérgio e Marco Teles'),
  );
});
