import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';
import { SQLiteProvider, useSQLiteContext, defaultDatabaseDirectory } from 'expo-sqlite';
import { createBibleRepository, type BibleRepository } from '@biblia/bible-data';
import { useTranslation } from 'react-i18next';
import manifest from '../../assets/bible-manifest.json';
import { Screen } from '../components/ui/screen';
import { Text } from '../components/ui/text';
import { Button } from '../components/ui/button';

// Metro retorna um assetId numérico para este arquivo gerado na instalação.
function loadAsset(): number {
  // Metro exige uma referência estática para incluir o banco no pacote offline.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const value: unknown = require('../../assets/bible.db');
  if (typeof value !== 'number') throw new Error('INVALID_BIBLE_ASSET');
  return value;
}
const assetId = loadAsset();
const Context = createContext<BibleRepository | null>(null);
export function useBible() {
  const repository = useContext(Context);
  if (!repository) throw new Error('BIBLE_PROVIDER_REQUIRED');
  return repository;
}
function RepositoryProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const repository = useMemo(
    () => createBibleRepository({ all: (sql, params) => db.getAllAsync<unknown>(sql, ...params) }),
    [db],
  );
  return <Context value={repository}>{children}</Context>;
}
export function BibleProvider({ children }: PropsWithChildren) {
  const { t } = useTranslation();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  if (error)
    return (
      <Screen>
        <Text accessibilityRole="alert">{t('bibleLoadError')}</Text>
        <Button
          label={t('retry')}
          onPress={() => {
            setError(false);
            setAttempt((value) => value + 1);
          }}
        />
      </Screen>
    );
  return (
    <SQLiteProvider
      key={attempt}
      databaseName="bible.db"
      directory={`${defaultDatabaseDirectory}/bible/${manifest.sourceHash}`}
      assetSource={{ assetId }}
      onError={() => {
        queueMicrotask(() => setError(true));
      }}
      onInit={async (db) => {
        const hash = await db.getFirstAsync<{ value: string }>(
          "SELECT value FROM meta WHERE key='source_hash'",
        );
        if (hash?.value !== manifest.sourceHash) throw new Error('BIBLE_VERSION_MISMATCH');
        await db.execAsync('PRAGMA query_only=ON');
        const mode = await db.getFirstAsync<{ query_only: number }>('PRAGMA query_only');
        if (mode?.query_only !== 1) throw new Error('BIBLE_WRITE_PROTECTION');
      }}
    >
      <RepositoryProvider>{children}</RepositoryProvider>
    </SQLiteProvider>
  );
}
