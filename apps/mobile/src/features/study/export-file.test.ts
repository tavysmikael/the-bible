import { exportFile } from './export-file';
import { createExport } from './export-model';
const mockWrite = jest.fn<Promise<void>, [string]>(() => Promise.resolve());
const mockShare = jest.fn<Promise<void>, [string, unknown]>(() => Promise.resolve());
const mockAvailable = jest.fn(() => Promise.resolve(true));
jest.mock('expo-file-system', () => ({
  Paths: { document: 'file:///documents' },
  File: class {
    uri = 'file:///documents/export.json';
    create() {}
    write(value: string) {
      return mockWrite(value);
    }
  },
}));
jest.mock('expo-sharing', () => ({
  isAvailableAsync: () => mockAvailable(),
  shareAsync: (uri: string, options: unknown) => mockShare(uri, options),
}));
const data = createExport({ study: [], history: [], ribbons: [], preferences: {} });
beforeEach(() => {
  jest.clearAllMocks();
  mockWrite.mockResolvedValue();
  mockAvailable.mockResolvedValue(true);
});
it('aguarda a escrita antes de abrir compartilhamento, com MIME JSON', async () => {
  let finish: (() => void) | undefined;
  mockWrite.mockImplementationOnce(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  const pending = exportFile(data, 'Exportar');
  expect(mockShare).not.toHaveBeenCalled();
  expect(mockWrite).toHaveBeenCalledWith(JSON.stringify(data, null, 2));
  finish?.();
  expect(await pending).toMatch(/^biblia-dados-\d+\.json$/);
  expect(mockShare).toHaveBeenCalledWith('file:///documents/export.json', {
    mimeType: 'application/json',
    UTI: 'public.json',
    dialogTitle: 'Exportar',
  });
});
it('falha de escrita impede compartilhar um arquivo incompleto', async () => {
  mockWrite.mockRejectedValueOnce(new Error('disk'));
  await expect(exportFile(data, 'Exportar')).rejects.toThrow('disk');
  expect(mockShare).not.toHaveBeenCalled();
});
it('preserva o arquivo local quando compartilhar não está disponível', async () => {
  mockAvailable.mockResolvedValueOnce(false);
  expect(await exportFile(data, 'Exportar')).toMatch(/\.json$/);
  expect(mockShare).not.toHaveBeenCalled();
});
