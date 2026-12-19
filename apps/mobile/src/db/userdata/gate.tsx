import { StudyProvider } from '../../features/study/context';
import { createStudyRepository, type StudyRepository } from '../../features/study/repository';
import { getRandomBytes } from 'expo-crypto';
import { v7 } from 'uuid';
import { createHistoryRepository, type HistoryRepository } from '../../features/history/repository';
import { HistoryProvider } from '../../features/history/context';
import { useEffect, useState, type PropsWithChildren } from 'react';
import { useTranslation } from 'react-i18next';
import { initializeUserdata } from './client';
import { Screen } from '../../components/ui/screen';
import { Text } from '../../components/ui/text';
import { Skeleton } from '../../components/ui/skeleton';
import { Button } from '../../components/ui/button';
export function UserdataGate({ children }: PropsWithChildren) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [repository, setRepository] = useState<{
    history: HistoryRepository;
    study: StudyRepository;
  } | null>(null);
  useEffect(() => {
    let active = true;
    void initializeUserdata().then(
      (database) => {
        if (active) {
          setRepository({
            history: createHistoryRepository(database, () => v7({ rng: () => getRandomBytes(16) })),
            study: createStudyRepository(database, () => v7({ rng: () => getRandomBytes(16) })),
          });
          setStatus('ready');
        }
      },
      () => {
        if (active) setStatus('error');
      },
    );
    return () => {
      active = false;
    };
  }, [attempt]);
  if (status === 'ready' && repository)
    return (
      <HistoryProvider repository={repository.history}>
        <StudyProvider repository={repository.study}>{children}</StudyProvider>
      </HistoryProvider>
    );
  return (
    <Screen>
      {status === 'error' ? (
        <>
          <Text accessibilityRole="alert">{t('userdataError')}</Text>
          <Button
            label={t('retry')}
            onPress={() => {
              setStatus('loading');
              setAttempt((n) => n + 1);
            }}
          />
        </>
      ) : (
        <Skeleton label={t('loading')} />
      )}
    </Screen>
  );
}
