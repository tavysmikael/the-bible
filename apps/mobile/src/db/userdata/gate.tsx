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
  useEffect(() => {
    let active = true;
    void initializeUserdata().then(
      () => {
        if (active) setStatus('ready');
      },
      () => {
        if (active) setStatus('error');
      },
    );
    return () => {
      active = false;
    };
  }, [attempt]);
  if (status === 'ready') return children;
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
