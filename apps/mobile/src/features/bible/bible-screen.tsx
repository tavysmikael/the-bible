import { useStudy } from '../study/context';
import { VerseActions } from '../study/verse-actions';
import { highlightColors } from '../study/highlights';
import { useHistory } from '../history/context';
import { useReadingTracker } from '../history/use-reading-tracker';
import { HistoryNotice } from '../history/history-ui';
import type { ListViewToken } from 'react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  BackHandler,
  FlatList,
  Keyboard,
  Pressable,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import type { Book, Verse, SearchHit } from '@biblia/bible-data';
import { highlightedParts, parseReference } from '@biblia/bible-data';
import { useBible } from '../../db/bible-provider';
import { useTheme, useTypography } from '../../design-system/theme-provider';
import { Text } from '../../components/ui/text';
import { Button } from '../../components/ui/button';
import { ListRow } from '../../components/ui/list-row';
import { Skeleton } from '../../components/ui/skeleton';
import { BottomSheet } from '../../components/ui/bottom-sheet';
import { ReadingPreferences } from '../settings/reading-preferences';
import { useReaderChrome } from './chrome';

type Chapter = { number: number; verses: Verse[] };
type Row =
  { kind: 'chapter'; chapter: number; key: string } | { kind: 'verse'; verse: Verse; key: string };
export function BibleScreen() {
  const history = useHistory();
  const study = useStudy();
  const highlights = useMemo(
    () =>
      new Map(
        study.entries.flatMap((e) =>
          e.highlight ? [[`${e.bookId}/${e.chapter}/${e.verse}`, e.highlight] as const] : [],
        ),
      ),
    [study.entries],
  );
  const tracker = useReadingTracker();
  const trackerRef = useRef(tracker);
  trackerRef.current = tracker;
  const bookRef = useRef<Book | null>(null);
  const chaptersRef = useRef<Chapter[]>([]);
  const restoring = useRef<{ chapter: number; verse: number } | null>(null);
  const [selectedVerse, setSelectedVerse] = useState<Verse | null>(null);
  const viewability = useRef({ itemVisiblePercentThreshold: 50, minimumViewTime: 200 }).current;
  const onVisible = useRef(
    ({ viewableItems }: { viewableItems: (Omit<ListViewToken, 'item'> & { item: Row })[] }) => {
      const currentBook = bookRef.current;
      if (!currentBook) return;
      const visible = viewableItems.flatMap((token) =>
        token.isViewable && token.item.kind === 'verse' ? [token.item.verse] : [],
      );
      if (restoring.current) {
        const desired = restoring.current;
        if (!visible.some((v) => v.chapter === desired.chapter && v.number === desired.verse))
          return;
        restoring.current = null;
      }
      const verse = visible[0];
      if (!verse) return;
      const chapter = chaptersRef.current.find((c) => c.number === verse.chapter);
      if (!chapter) return;
      const verseCount = chapter.verses.at(-1)?.number ?? 1;
      trackerRef.current.visible(
        {
          bookId: currentBook.id,
          bookName: currentBook.name,
          bookSlug: currentBook.slug,
          chapter: verse.chapter,
          verseCount,
          lastVerse: verse.number,
        },
        visible.some((v) => v.chapter === verse.chapter && v.number === verseCount),
      );
    },
  ).current;
  const typography = useTypography();
  const repository = useBible();
  const { t } = useTranslation();
  const { colors, preferences, name } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ book?: string; chapter?: string; verse?: string }>();
  const { immersive, setImmersive } = useReaderChrome();
  const [books, setBooks] = useState<Book[]>([]);
  const [book, setBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selector, setSelector] = useState<'books' | 'chapters' | 'font' | null>(null);
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [screenReader, setScreenReader] = useState(false);
  const [target, setTarget] = useState<{ chapter: number; verse: number } | null>(null);
  const [highlight, setHighlight] = useState<number | null>(null);
  useEffect(() => {
    trackerRef.current.block(Boolean(query.trim()) || selector !== null || selectedVerse !== null);
  }, [query, selector, selectedVerse]);
  const routed = useRef('');
  const list = useRef<FlatList<Row>>(null);
  const request = useRef(0);
  const lastY = useRef(0);
  const loadingEdge = useRef(false);
  const scrollTries = useRef(0);
  useEffect(() => {
    let active = true;
    void repository.getBooks().then(
      (rows) => {
        if (active) setBooks(rows);
      },
      () => {
        if (active) setError(true);
      },
    );
    return () => {
      active = false;
    };
  }, [repository]);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isScreenReaderEnabled().then((enabled) => {
      if (active) setScreenReader(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setScreenReader);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);
  useFocusEffect(
    useCallback(
      () => () => {
        setImmersive(false);
      },
      [setImmersive],
    ),
  );
  useEffect(() => {
    if (screenReader) setImmersive(false);
  }, [screenReader, setImmersive]);
  useEffect(() => {
    if (!immersive) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setImmersive(false);
      return true;
    });
    return () => sub.remove();
  }, [immersive, setImmersive]);
  const openChapter = useCallback(
    async (next: Book, chapter: number, verse = 1) => {
      const id = ++request.current;
      setLoading(true);
      setError(false);
      setImmersive(false);
      setSelector(null);
      setQuery('');
      setPage(0);
      Keyboard.dismiss();
      try {
        const rows = await repository.getChapter(next.id, chapter);
        if (id !== request.current) return;
        if (!rows.length || !rows.some((row) => row.number === verse))
          throw new Error('INVALID_REFERENCE');
        trackerRef.current.open({
          bookId: next.id,
          bookName: next.name,
          bookSlug: next.slug,
          chapter,
          verseCount: rows.at(-1)?.number ?? rows.length,
          lastVerse: verse,
        });
        restoring.current = { chapter, verse };
        setBook(next);
        setChapters([{ number: chapter, verses: rows }]);
        setTarget({ chapter, verse });
        setHighlight(rows.find((v) => v.number === verse)?.id ?? null);
        scrollTries.current = 0;
        lastY.current = 0;
        routed.current = `${next.slug}/${chapter}/${verse}`;
        router.setParams({ book: next.slug, chapter: String(chapter), verse: String(verse) });
      } catch {
        if (id === request.current) setError(true);
      } finally {
        if (id === request.current) setLoading(false);
      }
    },
    [repository, router, setImmersive],
  );
  useEffect(() => {
    if (
      !params.book ||
      !books.length ||
      routed.current === `${params.book}/${params.chapter ?? 1}/${params.verse ?? 1}`
    )
      return;
    const found = books.find((b) => b.slug === params.book);
    const chapter = Number(params.chapter ?? 1),
      verse = Number(params.verse ?? 1);
    if (found && Number.isSafeInteger(chapter) && Number.isSafeInteger(verse))
      void openChapter(found, chapter, verse);
    else setError(true);
  }, [params.book, params.chapter, params.verse, books, book, openChapter]);
  useEffect(() => {
    if (!highlight) return;
    const timer = setTimeout(() => setHighlight(null), 2500);
    return () => clearTimeout(timer);
  }, [highlight]);
  useEffect(() => {
    let active = true;
    if (!query.trim()) {
      setHits([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    setError(false);
    setImmersive(false);
    const timer = setTimeout(() => {
      void repository
        .search(query, page)
        .then(
          (rows) => {
            if (active) {
              setHits((old) => (page === 0 ? rows : [...old, ...rows]));
              setHasMore(rows.length === 40);
            }
          },
          () => {
            if (active) setError(true);
          },
        )
        .finally(() => {
          if (active) setSearching(false);
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, page, repository, setImmersive]);
  bookRef.current = book;
  chaptersRef.current = chapters;
  const rows = useMemo<Row[]>(
    () =>
      chapters.flatMap((chapter) => [
        { kind: 'chapter' as const, chapter: chapter.number, key: `c${chapter.number}` },
        ...chapter.verses.map((verse) => ({
          kind: 'verse' as const,
          verse,
          key: String(verse.id),
        })),
      ]),
    [chapters],
  );
  const targetIndex = target
    ? rows.findIndex(
        (row) =>
          row.kind === 'verse' &&
          row.verse.chapter === target.chapter &&
          row.verse.number === target.verse,
      )
    : -1;
  const scrollToTarget = () => {
    if (targetIndex >= 0 && scrollTries.current < 5) {
      scrollTries.current++;
      list.current?.scrollToIndex({ index: targetIndex, animated: false, viewPosition: 0 });
    }
  };
  useEffect(() => {
    if (targetIndex < 0) return;
    const timer = setTimeout(scrollToTarget, 100);
    return () => clearTimeout(timer);
  }, [targetIndex, rows]);
  async function edge(direction: 'previous' | 'next') {
    if (!book || loadingEdge.current || loading || (target && scrollTries.current < 1)) return;
    const boundary = direction === 'next' ? chapters.at(-1)?.number : chapters[0]?.number;
    if (boundary === undefined) return;
    const number = boundary + (direction === 'next' ? 1 : -1);
    if (number < 1 || number > book.chapterCount) return;
    loadingEdge.current = true;
    const epoch = request.current;
    try {
      const verses = await repository.getChapter(book.id, number);
      if (!verses.length || epoch !== request.current) return;
      setTarget(null);
      setChapters((old) => {
        const all =
          direction === 'next' ? [...old, { number, verses }] : [{ number, verses }, ...old];
        return direction === 'next' ? all.slice(-5) : all.slice(0, 5);
      });
    } catch {
      setError(true);
    } finally {
      loadingEdge.current = false;
    }
  }
  async function submitReference() {
    try {
      const ref = await repository.resolveReference(query);
      if (ref) await openChapter(ref.book, ref.chapter, ref.verse);
      else setError(true);
    } catch {
      setError(true);
    }
  }
  const header = (
    <View style={{ padding: 16, gap: 12 }}>
      <Text variant="heading" accessibilityRole="header">
        {book ? book.name : t('bibleLibrary')}
      </Text>
      <TextInput
        accessibilityLabel={t('bibleSearch')}
        placeholder={t('bibleSearchHint')}
        placeholderTextColor={colors.secondary}
        value={query}
        maxLength={300}
        onChangeText={(text) => {
          setPage(0);
          if (text.trim()) trackerRef.current.suspend();
          setQuery(text);
        }}
        onSubmitEditing={() => {
          if (parseReference(query)) void submitReference();
          else Keyboard.dismiss();
        }}
        returnKeyType="search"
        style={{
          minHeight: 48,
          borderWidth: 1,
          borderColor: colors.strongBorder,
          color: colors.text,
          padding: 12,
          borderRadius: 8,
          fontSize: preferences.fontSize,
          fontFamily: typography.regular,
        }}
      />
      {query.trim() && parseReference(query) ? (
        <Button
          label={t('openReference')}
          variant="quiet"
          onPress={() => {
            void submitReference();
          }}
        />
      ) : (
        book && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button label={t('chooseBook')} variant="quiet" onPress={() => setSelector('books')} />
            <Button
              label={t('chooseChapter')}
              variant="quiet"
              onPress={() => setSelector('chapters')}
            />
            <Button label={t('appearance')} variant="quiet" onPress={() => setSelector('font')} />
          </View>
        )
      )}
    </View>
  );
  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom', ...(immersive ? ['top' as const] : [])]}
      style={{ flex: 1, backgroundColor: colors.bg }}
    >
      {!immersive && header}
      <HistoryNotice />
      {error && (
        <View style={{ padding: 16, gap: 8 }}>
          <Text accessibilityRole="alert">{t('bibleActionError')}</Text>
          <Button
            label={t('retry')}
            onPress={() => {
              setError(false);
              if (book) void openChapter(book, chapters[0]?.number ?? 1);
              else void repository.getBooks().then(setBooks, () => setError(true));
            }}
          />
        </View>
      )}
      {(loading || searching) && (
        <View style={{ padding: 16 }}>
          <Skeleton label={t('loading')} />
        </View>
      )}
      {query.trim() ? (
        <FlatList
          key="search"
          data={hits}
          keyExtractor={(item) => String(item.id)}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 16, gap: 12 }}
          ListEmptyComponent={!searching ? <Text>{t('noBibleResults')}</Text> : undefined}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('verseReference', {
                book: item.bookName,
                chapter: item.chapter,
                verse: item.number,
              })}
              onPress={() => {
                const next = books.find((b) => b.id === item.bookId);
                if (next) void openChapter(next, item.chapter, item.number);
              }}
              style={{
                padding: 16,
                backgroundColor: colors.surface,
                borderRadius: 12,
                minHeight: 48,
              }}
            >
              <Text variant="label">
                {t('verseReference', {
                  book: item.bookName,
                  chapter: item.chapter,
                  verse: item.number,
                })}
              </Text>
              <Text>
                {highlightedParts(item.marked).map((part, index) => (
                  <Text
                    key={index}
                    style={
                      part.highlighted ? { color: colors.accent, fontWeight: '600' } : undefined
                    }
                  >
                    {part.text}
                  </Text>
                ))}
              </Text>
            </Pressable>
          )}
          ListFooterComponent={
            hasMore ? (
              <Button
                label={t('moreResults')}
                disabled={searching}
                onPress={() => setPage((n) => n + 1)}
              />
            ) : undefined
          }
        />
      ) : !book ? (
        <FlatList
          key="catalog"
          data={books}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <ListRow
              title={item.name}
              description={t('chapterCount', { count: item.chapterCount })}
              onPress={() => {
                void openChapter(item, 1);
              }}
            />
          )}
        />
      ) : (
        <FlatList
          key={`reader-${book.id}`}
          viewabilityConfig={viewability}
          onViewableItemsChanged={onVisible}
          ref={list}
          data={rows}
          keyExtractor={(item) => item.key}
          extraData={[highlight, preferences, colors, study.entries]}
          initialNumToRender={24}
          windowSize={7}
          maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
          contentContainerStyle={{ paddingHorizontal: preferences.margin, paddingBottom: 32 }}
          onScroll={(event) => {
            const y = event.nativeEvent.contentOffset.y;
            const delta = y - lastY.current;
            if (Math.abs(delta) > 16) {
              if (!screenReader) setImmersive(delta > 0 && y > 80);
              lastY.current = y;
            }
          }}
          scrollEventThrottle={32}
          onStartReached={() => {
            void edge('previous');
          }}
          onStartReachedThreshold={0.05}
          onEndReached={() => {
            void edge('next');
          }}
          onEndReachedThreshold={0.3}
          onScrollToIndexFailed={(info) => {
            if (scrollTries.current < 5) {
              list.current?.scrollToOffset({
                offset: Math.max(0, info.averageItemLength * info.index),
                animated: false,
              });
              setTimeout(scrollToTarget, 150);
            }
          }}
          renderItem={({ item }) =>
            item.kind === 'chapter' ? (
              <Text variant="heading" accessibilityRole="header" style={{ paddingVertical: 24 }}>
                {t('chapterNumber', { number: item.chapter })}
              </Text>
            ) : (
              <Pressable
                onLongPress={() => setSelectedVerse(item.verse)}
                accessibilityHint={t('verseActionsHint')}
                onAccessibilityAction={(event) => {
                  if (event.nativeEvent.actionName === 'longpress') setSelectedVerse(item.verse);
                }}
                accessibilityActions={[{ name: 'longpress', label: t('verseActions') }]}
                onPress={() => setImmersive(false)}
                accessibilityLabel={t('verseFullLabel', {
                  book: book.name,
                  chapter: item.verse.chapter,
                  verse: item.verse.number,
                  text: item.verse.text,
                })}
                style={{
                  paddingVertical: 6,
                  backgroundColor:
                    item.verse.id === highlight
                      ? colors.selection
                      : (() => {
                          const color = highlights.get(
                            `${item.verse.bookId}/${item.verse.chapter}/${item.verse.number}`,
                          );
                          return color ? highlightColors[name][color] : 'transparent';
                        })(),
                  minHeight: 44,
                }}
              >
                <Text>
                  <Text variant="caption">
                    {item.verse.number}
                    {'  '}
                  </Text>
                  {item.verse.text}
                </Text>
              </Pressable>
            )
          }
        />
      )}
      {immersive && (
        <View style={{ position: 'absolute', right: 16, bottom: 16 }}>
          <Button label={t('showControls')} onPress={() => setImmersive(false)} />
        </View>
      )}
      <VerseActions
        point={
          book && selectedVerse
            ? {
                bookId: book.id,
                bookName: book.name,
                bookSlug: book.slug,
                chapter: selectedVerse.chapter,
                verse: selectedVerse.number,
                verseText: selectedVerse.text,
              }
            : null
        }
        onClose={() => setSelectedVerse(null)}
      />
      <BottomSheet
        visible={selector !== null}
        title={t(
          selector === 'books'
            ? 'chooseBook'
            : selector === 'chapters'
              ? 'chooseChapter'
              : 'appearance',
        )}
        onClose={() => setSelector(null)}
      >
        {selector === 'books' ? (
          books.map((item) => (
            <ListRow
              key={item.id}
              title={item.name}
              selected={item.id === book?.id}
              onPress={() => {
                void openChapter(item, 1);
              }}
            />
          ))
        ) : selector === 'chapters' && book ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {Array.from({ length: book.chapterCount }, (_, index) => (
              <Button
                key={index}
                label={t(
                  history.ribbons.some((r) => r.bookId === book.id && r.chapter === index + 1)
                    ? 'ribbonChapter'
                    : 'chapterNumber',
                  { number: index + 1 },
                )}
                variant="quiet"
                onPress={() => {
                  void openChapter(book, index + 1);
                }}
              />
            ))}
          </View>
        ) : selector === 'font' ? (
          <ReadingPreferences />
        ) : null}
      </BottomSheet>
    </SafeAreaView>
  );
}
