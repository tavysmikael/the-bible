import { useEffect, useState } from 'react';
import { Share, View } from 'react-native';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { BottomSheet } from '../../components/ui/bottom-sheet';
import { Button } from '../../components/ui/button';
import { Text } from '../../components/ui/text';
import { useTheme, useTypography } from '../../design-system/theme-provider';
import { useHistory } from '../history/context';
import { useStudy } from './context';
import { highlightColors } from './highlights';
import type { StudyPoint, Highlight } from './repository';
export function StudyNotice() {
  const { error, store } = useStudy(),
    { t } = useTranslation();
  return error ? (
    <View style={{ gap: 8 }}>
      <Text accessibilityRole="alert">{t('studySaveError')}</Text>
      <Button label={t('retry')} onPress={() => store?.retry()} />
    </View>
  ) : null;
}
export function VerseActions({
  point,
  onClose,
}: {
  point: StudyPoint | null;
  onClose: () => void;
}) {
  const { entries, store } = useStudy(),
    history = useHistory(),
    { t } = useTranslation(),
    { colors, name, preferences } = useTheme(),
    typography = useTypography();
  const entry = point
    ? entries.find(
        (e) => e.bookId === point.bookId && e.chapter === point.chapter && e.verse === point.verse,
      )
    : undefined;
  const [draft, setDraft] = useState(''),
    [message, setMessage] = useState<'copied' | 'studyActionError' | null>(null);
  useEffect(() => {
    setDraft(entry?.note ?? '');
    setMessage(null);
  }, [point?.bookId, point?.chapter, point?.verse, entry?.note]);
  const shared = point
    ? `${point.verseText}\n${point.bookName} ${point.chapter}:${point.verse} — BLIVRE\n${t('authors')} · CC BY 3.0 BR`
    : '';
  return (
    <BottomSheet visible={point !== null} title={t('verseActions')} onClose={onClose}>
      {point && (
        <>
          <Text variant="label">
            {t('verseReference', {
              book: point.bookName,
              chapter: point.chapter,
              verse: point.verse,
            })}
          </Text>
          <Text>{point.verseText}</Text>
          <StudyNotice />
          {message && <Text accessibilityLiveRegion="polite">{t(message)}</Text>}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button
              label={t('copyVerse')}
              onPress={() => {
                void Clipboard.setStringAsync(shared).then(
                  () => setMessage('copied'),
                  () => setMessage('studyActionError'),
                );
              }}
            />
            <Button
              variant="quiet"
              label={t('shareVerse')}
              onPress={() => {
                void Share.share({ message: shared }).catch(() => setMessage('studyActionError'));
              }}
            />
            <Button
              variant="quiet"
              label={t(entry?.favorite ? 'unfavoriteVerse' : 'favoriteVerse')}
              accessibilityState={{ selected: entry?.favorite ?? false }}
              onPress={() => store?.toggleFavorite(point)}
            />
            <Button
              variant="quiet"
              label={t('markReadingPoint')}
              onPress={() => {
                history.store?.ribbon({ ...point });
                onClose();
              }}
            />
          </View>
          <Text variant="label">{t('highlightVerse')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(['amber', 'rose', 'sage', 'blue'] as Highlight[]).map((color) => (
              <Button
                key={color}
                variant="quiet"
                style={{ backgroundColor: highlightColors[name][color] }}
                label={t(`highlight_${color}`)}
                accessibilityState={{ selected: entry?.highlight === color }}
                onPress={() => store?.highlight(point, color)}
              />
            ))}
          </View>
          {entry?.highlight && (
            <Button
              variant="quiet"
              label={t('removeHighlight')}
              onPress={() => store?.highlight(point, null)}
            />
          )}
          <Text variant="label">{t('verseNote')}</Text>
          <BottomSheetTextInput
            accessibilityLabel={t('verseNote')}
            multiline
            maxLength={10000}
            value={draft}
            onChangeText={setDraft}
            textAlignVertical="top"
            style={{
              minHeight: 144,
              padding: 12,
              borderWidth: 1,
              borderColor: colors.strongBorder,
              color: colors.text,
              borderRadius: 8,
              fontSize: preferences.fontSize,
              fontFamily: typography.regular,
            }}
          />
          <Text variant="caption" tone="secondary">
            {t('noteCharacters', { count: draft.length })}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button
              label={t('saveNote')}
              disabled={!store}
              onPress={() => {
                store?.note(point, draft);
                if (!store?.getSnapshot().error) onClose();
              }}
            />
            <Button variant="quiet" label={t('cancel')} onPress={onClose} />
          </View>
        </>
      )}
    </BottomSheet>
  );
}
