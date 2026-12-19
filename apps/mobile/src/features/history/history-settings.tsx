import { View, Switch } from 'react-native';
import { useTranslation } from 'react-i18next';
import { usePreferences } from '../../providers/preferences-context';
import { useHistory } from './context';
import { Text } from '../../components/ui/text';
import { Button } from '../../components/ui/button';
export function HistorySettings() {
  const { preferences, update } = usePreferences(),
    { store } = useHistory(),
    { t } = useTranslation();
  return (
    <View style={{ gap: 12 }}>
      <Text variant="heading" accessibilityRole="header">
        {t('historyPrivacy')}
      </Text>
      <Text tone="secondary">{t('historyLocalOnly')}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Text style={{ flex: 1 }}>{t('pauseHistory')}</Text>
        <Switch
          accessibilityLabel={t('pauseHistory')}
          value={preferences.historyPaused}
          onValueChange={(value) => {
            store?.setPaused(value);
            update({ historyPaused: value });
          }}
          style={{ minHeight: 44, minWidth: 44 }}
        />
      </View>
      <Text>{t('completionDelay', { seconds: preferences.completionMs / 1000 })}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {[1000, 2000, 5000, 10000].map((ms) => (
          <Button
            key={ms}
            variant={preferences.completionMs === ms ? 'primary' : 'quiet'}
            label={t('seconds', { count: ms / 1000 })}
            accessibilityState={{ selected: preferences.completionMs === ms }}
            onPress={() => update({ completionMs: ms })}
          />
        ))}
      </View>
    </View>
  );
}
