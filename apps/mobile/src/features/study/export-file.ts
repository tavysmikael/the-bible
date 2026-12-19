import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { createExport } from './export-model';
export async function exportFile(data: ReturnType<typeof createExport>, dialogTitle: string) {
  const name = `biblia-dados-${Date.now()}.json`;
  const file = new File(Paths.document, name);
  file.create();
  // Outro aplicativo lerá este arquivo; a escrita deve terminar antes do seletor.
  await file.write(JSON.stringify(data, null, 2));
  if (await Sharing.isAvailableAsync())
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      UTI: 'public.json',
      dialogTitle,
    });
  return name;
}
