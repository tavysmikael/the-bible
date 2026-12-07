import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '../components/ui/screen';
import { Text } from '../components/ui/text';
import { Button } from '../components/ui/button';
export default function NotFound() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Screen>
      <Text variant="heading">{t('notFound')}</Text>
      <Button label={t('returnHome')} onPress={() => router.replace('/')} />
    </Screen>
  );
}
