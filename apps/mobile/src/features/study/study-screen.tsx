import { useState } from 'react';
import { FlatList, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useTheme, useTypography } from '../../design-system/theme-provider';
import { Text } from '../../components/ui/text';
import { Button } from '../../components/ui/button';
import { ListRow } from '../../components/ui/list-row';
import { EmptyState } from '../../components/ui/empty-state';
import { useHistory } from '../history/context';
import { useStudy } from './context';
import { filterStudy, highlightColors, type StudyFilter } from './highlights';
import { StudyNotice, VerseActions } from './verse-actions';
import type { StudyPoint } from './repository';
import { createExport } from './export-model';
import { exportFile } from './export-file';
export function StudyScreen() {
  const { entries, store } = useStudy(),
    history = useHistory(),
    { t } = useTranslation(),
    router = useRouter(),
    { colors, name, preferences } = useTheme(),
    typography = useTypography();
  const [filter, setFilter] = useState<StudyFilter>('all'),
    [query, setQuery] = useState(''),
    [selected, setSelected] = useState<StudyPoint | null>(null),
    [busy, setBusy] = useState(false),
    [exportStatus, setExportStatus] = useState<{ error: boolean; name: string } | null>(null);
  const rows = filterStudy(entries, filter, query);
  async function exportData() {
    setBusy(true);
    setExportStatus(null);
    try {
      if (!store || !history.store) throw Error('DATA_NOT_READY');
      const saved = history.store.exportData();
      const file = await exportFile(
        createExport({
          study: store.exportEntries(),
          history: saved.history,
          ribbons: saved.ribbons,
          preferences,
        }),
        t('exportMyData'),
      );
      setExportStatus({ error: false, name: file });
    } catch {
      setExportStatus({ error: true, name: '' });
    } finally {
      setBusy(false);
    }
  }
  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={{ flex: 1, backgroundColor: colors.bg }}
    >
      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 24, gap: 16 }}
        ListHeaderComponent={
          <View style={{ gap: 16 }}>
            <Text variant="title" accessibilityRole="header">
              {t('study')}
            </Text>
            <Text tone="secondary">{t('studyLocalDescription')}</Text>
            <StudyNotice />
            <TextInput
              accessibilityLabel={t('searchStudy')}
              placeholder={t('searchStudy')}
              placeholderTextColor={colors.secondary}
              value={query}
              onChangeText={setQuery}
              maxLength={300}
              style={{
                minHeight: 48,
                padding: 12,
                borderWidth: 1,
                borderColor: colors.strongBorder,
                color: colors.text,
                borderRadius: 8,
                fontSize: preferences.fontSize,
                fontFamily: typography.regular,
              }}
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {(['all', 'favorites', 'highlights', 'notes'] as StudyFilter[]).map((value) => (
                <Button
                  key={value}
                  variant={filter === value ? 'primary' : 'quiet'}
                  label={t(`studyFilter_${value}`)}
                  accessibilityState={{ selected: filter === value }}
                  onPress={() => setFilter(value)}
                />
              ))}
            </View>
            <Button
              variant="quiet"
              label={t('exportMyData')}
              disabled={busy || !store || !history.store}
              onPress={() => {
                void exportData();
              }}
            />
            <Text variant="caption" tone="secondary">
              {t('exportPrivacy')}
            </Text>
            {exportStatus && (
              <Text accessibilityLiveRegion="polite">
                {t(exportStatus.error ? 'exportError' : 'exportCreated', {
                  name: exportStatus.name,
                })}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          <EmptyState title={t('studyEmpty')} description={t('studyEmptyDescription')} />
        }
        renderItem={({ item }) => (
          <View
            style={{
              padding: 12,
              gap: 8,
              borderRadius: 12,
              backgroundColor: item.highlight
                ? highlightColors[name][item.highlight]
                : colors.surface,
            }}
          >
            <ListRow
              title={t('verseReference', {
                book: item.bookName,
                chapter: item.chapter,
                verse: item.verse,
              })}
              onPress={() =>
                router.navigate({
                  pathname: '/bible',
                  params: {
                    book: item.bookSlug,
                    chapter: String(item.chapter),
                    verse: String(item.verse),
                  },
                })
              }
            />
            {item.favorite && <Text variant="caption">{t('favoriteVerse')}</Text>}
            <Text>{item.verseText}</Text>
            {Boolean(item.note) && <Text>{item.note}</Text>}
            <Button variant="quiet" label={t('editStudy')} onPress={() => setSelected(item)} />
          </View>
        )}
      />
      <VerseActions point={selected} onClose={() => setSelected(null)} />
    </SafeAreaView>
  );
}
