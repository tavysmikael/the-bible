import { View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { BibleApiClient } from '../../api/client';
import { Screen } from '../../components/ui/screen';
import { Text } from '../../components/ui/text';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';
import { EmptyState } from '../../components/ui/empty-state';

export function HomeScreen({ client }: { client: BibleApiClient | null }) {
  const { t } = useTranslation();
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => {
      if (!client) throw new Error('MISSING_API_URL');
      return client.getHealth();
    },
    enabled: client !== null,
  });
  return (
    <Screen>
      <View style={{ gap: 12, paddingTop: 24, paddingBottom: 12 }}>
        <Text variant="caption" tone="secondary" style={{ letterSpacing: 2 }}>
          {t('eyebrow')}
        </Text>
        <Text variant="title" accessibilityRole="header">
          {t('title')}
        </Text>
        <Text tone="secondary">{t('description')}</Text>
      </View>
      <Card>
        <Text variant="heading" accessibilityRole="header">
          {t('continueReading')}
        </Text>
        <EmptyState compact title={t('noReading')} description={t('noReadingDescription')} />
      </Card>
      <Card>
        <Text variant="heading" accessibilityRole="header">
          {t('foundation')}
        </Text>
        <Text tone="secondary">{t('foundationDescription')}</Text>
        {client && health.isPending && !health.isPaused && <Skeleton label={t('connecting')} />}
        <Text variant="label" accessibilityLiveRegion="polite">
          {!client
            ? t('configurationError')
            : health.isSuccess
              ? t('connected')
              : health.isPaused
                ? t('apiPaused')
                : health.isPending
                  ? t('connecting')
                  : t('unavailable')}
        </Text>
        {(!client || health.isError) && (
          <Text variant="caption" tone="secondary">
            {!client ? t('configurationHelp') : t('connectionHelp')}
          </Text>
        )}
        {client && health.isError && (
          <Button
            label={t('retry')}
            accessibilityLabel={t('retryLabel')}
            onPress={() => {
              void health.refetch();
            }}
          />
        )}
      </Card>
      <View style={{ marginTop: 'auto', paddingTop: 24, gap: 4 }}>
        <Text variant="caption" tone="secondary">
          {t('credits')}
        </Text>
        <Text variant="caption" tone="secondary">
          {t('authors')}
        </Text>
      </View>
    </Screen>
  );
}
