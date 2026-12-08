import { useTranslation } from 'react-i18next';
import { Screen } from './screen';
import { Text } from './text';
import { Button } from './button';
export function ErrorScreen({ retry }: { retry: () => void }) {
  const { t } = useTranslation();
  return (
    <Screen>
      <Text variant="title" accessibilityRole="header">
        {t('errorTitle')}
      </Text>
      <Text>{t('errorDescription')}</Text>
      <Button label={t('retry')} onPress={retry} />
    </Screen>
  );
}
