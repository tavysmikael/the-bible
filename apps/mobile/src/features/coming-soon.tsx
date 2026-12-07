import { useTranslation } from 'react-i18next';
import { Screen } from '../components/ui/screen';
import { Text } from '../components/ui/text';
import { Card } from '../components/ui/card';
import { EmptyState } from '../components/ui/empty-state';
export function ComingSoon({
  titleKey,
  descriptionKey,
}: {
  titleKey: string;
  descriptionKey: string;
}) {
  const { t } = useTranslation();
  return (
    <Screen>
      <Text variant="caption" tone="secondary" style={{ letterSpacing: 2 }}>
        {t('soon')}
      </Text>
      <Card>
        <EmptyState title={t(titleKey)} description={t(descriptionKey)} />
      </Card>
    </Screen>
  );
}
