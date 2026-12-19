import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { usePreferences } from '../../providers/preferences-context';
import { useTheme } from '../../design-system/theme-provider';
import { Text } from '../../components/ui/text';
import { Button } from '../../components/ui/button';
import { ListRow } from '../../components/ui/list-row';
import { Card } from '../../components/ui/card';

export function ReadingPreferences({ section = 'all' }: { section?: 'all' | 'theme' | 'font' }) {
  const { t } = useTranslation();
  const { preferences, update, storageError, retrySave } = usePreferences();
  const { fontsAvailable } = useTheme();
  return (
    <View style={{ gap: 24 }}>
      {section !== 'font' && (
        <View>
          <Text variant="heading" accessibilityRole="header">
            {t('theme')}
          </Text>
          {(['system', 'light', 'dark', 'parchment'] as const).map((theme) => (
            <ListRow
              key={theme}
              title={t(`theme_${theme}`)}
              selected={preferences.theme === theme}
              onPress={() => update({ theme })}
            />
          ))}
        </View>
      )}
      {section !== 'theme' && (
        <>
          <View>
            <Text variant="heading" accessibilityRole="header">
              {t('font')}
            </Text>
            {(['garamond', 'lora', 'crimson'] as const).map((font) => (
              <ListRow
                key={font}
                title={t(`font_${font}`)}
                selected={preferences.font === font}
                onPress={() => update({ font })}
              />
            ))}
          </View>
          <View style={{ gap: 12 }}>
            <Text variant="label">{t('fontSize')}</Text>
            <Text accessibilityLiveRegion="polite">
              {t('fontSizeValue', { value: preferences.fontSize })}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              <Button
                label={t('decrease')}
                accessibilityLabel={t('decreaseFont')}
                variant="quiet"
                disabled={preferences.fontSize <= 16}
                onPress={() => update({ fontSize: preferences.fontSize - 1 })}
              />
              <Button
                label={t('increase')}
                accessibilityLabel={t('increaseFont')}
                variant="quiet"
                disabled={preferences.fontSize >= 30}
                onPress={() => update({ fontSize: preferences.fontSize + 1 })}
              />
            </View>
          </View>
          <View style={{ gap: 12 }}>
            <Text variant="label">{t('lineHeight')}</Text>
            <Text accessibilityLiveRegion="polite">
              {t('lineHeightValue', {
                value: new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(
                  preferences.lineHeight,
                ),
              })}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              <Button
                label={t('decrease')}
                accessibilityLabel={t('decreaseLineHeight')}
                variant="quiet"
                disabled={preferences.lineHeight <= 1.3}
                onPress={() =>
                  update({ lineHeight: Math.round((preferences.lineHeight - 0.1) * 10) / 10 })
                }
              />
              <Button
                label={t('increase')}
                accessibilityLabel={t('increaseLineHeight')}
                variant="quiet"
                disabled={preferences.lineHeight >= 2}
                onPress={() =>
                  update({ lineHeight: Math.round((preferences.lineHeight + 0.1) * 10) / 10 })
                }
              />
            </View>
          </View>
        </>
      )}
      <View style={{ gap: 12 }}>
        <Text variant="label">{t('readingMargin')}</Text>
        <Text>{t('marginValue', { value: preferences.margin })}</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Button
            label={t('decrease')}
            accessibilityLabel={t('decreaseMargin')}
            variant="quiet"
            disabled={preferences.margin <= 12}
            onPress={() => update({ margin: preferences.margin - 4 })}
          />
          <Button
            label={t('increase')}
            accessibilityLabel={t('increaseMargin')}
            variant="quiet"
            disabled={preferences.margin >= 40}
            onPress={() => update({ margin: preferences.margin + 4 })}
          />
        </View>
      </View>
      <Card>
        <Text variant="heading">{t('preview')}</Text>
        <Text>{t('previewText')}</Text>
      </Card>
      {!fontsAvailable && (
        <Text variant="caption" tone="secondary">
          {t('fontFallback')}
        </Text>
      )}
      <Text variant="caption" tone="secondary">
        {t('savedLocally')}
      </Text>
      {storageError && (
        <Card>
          <Text accessibilityRole="alert">{t('storageError')}</Text>
          <Button
            label={t('retrySave')}
            onPress={() => {
              void retrySave();
            }}
          />
        </Card>
      )}
    </View>
  );
}
