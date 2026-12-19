import { useEffect, useState } from 'react';
import { Alert, SectionList, TextInput, View } from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { useRouter, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useTypography, useTheme } from '../../design-system/theme-provider';
import { Text } from '../../components/ui/text';
import { Button } from '../../components/ui/button';
import { ListRow } from '../../components/ui/list-row';
import { EmptyState } from '../../components/ui/empty-state';
import { useHistory } from './context';
import { groupHistory, readingHref } from './grouping';
import type { HistoryEntry } from './repository';

export function HistoryNotice() {
  const { error, store } = useHistory();
  const { t } = useTranslation();
  if (!error) return null;
  return (
    <View style={{ padding: 16, gap: 8 }}>
      <Text accessibilityRole="alert">{t('historySaveError')}</Text>
      <Button label={t('retry')} onPress={() => store?.retry()} />
    </View>
  );
}
function Entry({
  entry,
  onNavigate,
  actions = true,
  onRemove,
}: {
  entry: HistoryEntry;
  onNavigate: (href: Href) => void;
  actions?: boolean;
  onRemove?: (id: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const { store } = useHistory();
  const age = Math.max(0, Date.now() - entry.lastReadAt);
  const minutes = Math.floor(age / 60000);
  const relative =
    minutes < 1
      ? t('justNow')
      : new Intl.RelativeTimeFormat(i18n.language, { numeric: 'auto' }).format(
          -Math.floor(minutes < 60 ? minutes : minutes < 1440 ? minutes / 60 : minutes / 1440),
          minutes < 60 ? 'minute' : minutes < 1440 ? 'hour' : 'day',
        );
  const content = (
    <View style={{ paddingVertical: 8 }}>
      <ListRow
        title={t('historyItem', {
          book: entry.bookName,
          chapter: entry.chapter,
          verse: entry.lastVerse,
        })}
        description={relative}
        accessibilityLabel={t('historyA11y', {
          book: entry.bookName,
          chapter: entry.chapter,
          verse: entry.lastVerse,
          date: new Date(entry.lastReadAt).toLocaleString(i18n.language),
        })}
        onPress={() => onNavigate(readingHref(entry))}
      />
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={t('chapterProgress')}
        accessibilityValue={{ min: 0, max: entry.verseCount, now: entry.lastVerse }}
        style={{ height: 4, backgroundColor: colors.border, marginHorizontal: 12, borderRadius: 4 }}
      >
        <View
          style={{
            height: 4,
            width: `${Math.min(100, (entry.lastVerse / entry.verseCount) * 100)}%`,
            backgroundColor: colors.accent,
            borderRadius: 4,
          }}
        />
      </View>
      {actions && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          <Button
            variant="quiet"
            label={t(entry.pinned ? 'unpinHistory' : 'pinHistory')}
            onPress={() => store?.pin(entry.id, !entry.pinned)}
          />
          <Button
            variant="quiet"
            label={t('deleteHistoryItem')}
            onPress={() => onRemove?.(entry.id)}
          />
        </View>
      )}
    </View>
  );
  return actions ? (
    <Swipeable
      renderRightActions={() => (
        <Button label={t('deleteHistoryItem')} onPress={() => onRemove?.(entry.id)} />
      )}
    >
      {content}
    </Swipeable>
  ) : (
    content
  );
}
export function ContinueReading({ onNavigate }: { onNavigate?: (href: Href) => void }) {
  const { entries } = useHistory(),
    { t } = useTranslation(),
    router = useRouter();
  const latest = [...entries].sort((a, b) => b.lastReadAt - a.lastReadAt)[0];
  return latest ? (
    <Entry
      entry={latest}
      actions={false}
      onNavigate={onNavigate ?? ((href) => router.navigate(href))}
    />
  ) : (
    <EmptyState compact title={t('noReading')} description={t('noReadingDescription')} />
  );
}
export function Ribbons({ onNavigate }: { onNavigate?: (href: Href) => void }) {
  const { ribbons } = useHistory(),
    { t } = useTranslation(),
    router = useRouter();
  if (!ribbons.length) return null;
  return (
    <View>
      <Text variant="label" accessibilityRole="header">
        {t('ribbons')}
      </Text>
      {ribbons.map((ribbon) => (
        <ListRow
          key={ribbon.id}
          title={t('historyItem', {
            book: ribbon.bookName,
            chapter: ribbon.chapter,
            verse: ribbon.verse,
          })}
          onPress={() => {
            (onNavigate ?? ((href) => router.navigate(href)))(
              readingHref({ ...ribbon, lastVerse: ribbon.verse }),
            );
          }}
        />
      ))}
    </View>
  );
}
export function HistoryList({
  compact = false,
  onNavigate,
}: {
  compact?: boolean;
  onNavigate?: (href: Href) => void;
}) {
  const { entries, store } = useHistory(),
    { t } = useTranslation(),
    { colors, preferences } = useTheme(),
    router = useRouter();
  const typography = useTypography();
  const [query, setQuery] = useState('');
  const [undo, setUndo] = useState<{ run: () => void } | null>(null);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => setUndo(null), 8000);
    return () => clearTimeout(timer);
  }, [undo]);
  const remove = (ids: string[]) => {
    const restore = store?.remove(ids);
    if (restore) setUndo({ run: restore });
  };
  const groups = groupHistory(entries, query, now);
  const navigate = onNavigate ?? ((href) => router.navigate(href));
  const header = (
    <View style={{ gap: 12 }}>
      <HistoryNotice />
      {preferences.historyPaused && (
        <Text accessibilityLiveRegion="polite">{t('historyIsPaused')}</Text>
      )}
      <TextInput
        maxLength={300}
        accessibilityLabel={t('searchHistory')}
        placeholder={t('searchHistory')}
        placeholderTextColor={colors.secondary}
        value={query}
        onChangeText={setQuery}
        style={{
          minHeight: 48,
          borderWidth: 1,
          borderColor: colors.strongBorder,
          padding: 12,
          borderRadius: 8,
          color: colors.text,
          fontSize: preferences.fontSize,
          fontFamily: typography.regular,
        }}
      />
      {!compact && (
        <Button
          variant="quiet"
          label={t('clearHistory')}
          disabled={!entries.length}
          onPress={() =>
            Alert.alert(t('clearHistory'), t('clearHistoryConfirm'), [
              { text: t('cancel'), style: 'cancel' },
              {
                text: t('clearHistory'),
                style: 'destructive',
                onPress: () => remove(entries.map((e) => e.id)),
              },
            ])
          }
        />
      )}
      {undo && (
        <View
          accessibilityLiveRegion="polite"
          style={{ padding: 12, backgroundColor: colors.selection, gap: 8 }}
        >
          <Text>{t('historyDeleted')}</Text>
          <Button
            label={t('undo')}
            onPress={() => {
              undo.run();
              setUndo(null);
            }}
          />
        </View>
      )}
    </View>
  );
  if (compact) {
    let count = 0;
    return (
      <View style={{ gap: 8 }}>
        {header}
        {groups.map((group) => {
          const items = group.entries.slice(0, Math.max(0, 8 - count));
          count += items.length;
          return items.length ? (
            <View key={group.key}>
              <Text variant="caption" tone="secondary">
                {t(group.key)}
              </Text>
              {items.map((entry) => (
                <Entry
                  key={entry.id}
                  entry={entry}
                  onNavigate={navigate}
                  onRemove={(id) => remove([id])}
                />
              ))}
            </View>
          ) : null;
        })}
        {!groups.length && <Text tone="secondary">{t('noRecents')}</Text>}
      </View>
    );
  }
  return (
    <SectionList
      sections={groups.map((g) => ({ ...g, data: g.entries }))}
      keyExtractor={(entry) => entry.id}
      ListHeaderComponent={header}
      ListEmptyComponent={<EmptyState title={t('noReading')} description={t('noHistoryResults')} />}
      renderSectionHeader={({ section }) => (
        <Text
          variant="heading"
          accessibilityRole="header"
          style={{ paddingVertical: 12, backgroundColor: colors.bg }}
        >
          {t(section.key)}
        </Text>
      )}
      renderItem={({ item }) => (
        <Entry entry={item} onNavigate={navigate} onRemove={(id) => remove([id])} />
      )}
      contentContainerStyle={{ padding: 24, gap: 8 }}
      stickySectionHeadersEnabled
    />
  );
}
