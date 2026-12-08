import { useState } from 'react';
import { Linking } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Screen } from '../components/ui/screen';
import { Card } from '../components/ui/card';
import { Text } from '../components/ui/text';
import { Button } from '../components/ui/button';
export default function CreditsRoute() {
  const { t } = useTranslation();
  const [error, setError] = useState(false);
  const open = (url: string) => {
    setError(false);
    void Linking.openURL(url).catch(() => setError(true));
  };
  return (
    <Screen>
      <Card>
        <Text variant="heading">{t('credits')}</Text>
        <Text>{t('authors')}</Text>
        <Text tone="secondary">{t('licenseDescription')}</Text>
        <Button
          label={t('openLicense')}
          onPress={() => open('https://creativecommons.org/licenses/by/3.0/br/')}
        />
        <Button
          label={t('openSource')}
          variant="quiet"
          onPress={() => open('https://github.com/blivre/BibliaLivre')}
        />
      </Card>
      <Text tone="secondary">{t('fontLicenses')}</Text>
      {error && <Text accessibilityRole="alert">{t('linkError')}</Text>}
    </Screen>
  );
}
