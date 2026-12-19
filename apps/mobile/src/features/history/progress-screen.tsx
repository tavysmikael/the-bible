import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import type { Book } from '@biblia/bible-data';
import { useBible } from '../../db/bible-provider';
import { Screen } from '../../components/ui/screen';
import { Text } from '../../components/ui/text';
import { ListRow } from '../../components/ui/list-row';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';
import { useHistory } from './context';
import { HistoryNotice } from './history-ui';
export function ProgressScreen() {
  const repository = useBible(),
    { entries } = useHistory(),
    { t } = useTranslation(),
    router = useRouter();
  const [books, setBooks] = useState<Book[]>([]),
    [error, setError] = useState(false),
    [attempt, setAttempt] = useState(0);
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
  }, [repository, attempt]);
  const completed = entries.filter((entry) => entry.completedAt !== null);
  const total = books.reduce((sum, book) => sum + book.chapterCount, 0);
  return (
    <Screen>
      <Text variant="title" accessibilityRole="header">
        {t('progress')}
      </Text>
      <HistoryNotice />
      <Text>
        {t('totalReadingProgress', {
          completed: completed.length,
          total,
          seconds: Math.floor(entries.reduce((sum, e) => sum + e.secondsRead, 0)),
        })}
      </Text>
      {!books.length && !error && <Skeleton label={t('loading')} />}
      {error && (
        <>
          <Text accessibilityRole="alert">{t('bibleActionError')}</Text>
          <Button
            label={t('retry')}
            onPress={() => {
              setError(false);
              setAttempt((n) => n + 1);
            }}
          />
        </>
      )}
      {books.map((book) => {
        const count = completed.filter((e) => e.bookId === book.id).length;
        return (
          <ListRow
            key={book.id}
            title={book.name}
            description={t('bookReadingProgress', {
              completed: count,
              total: book.chapterCount,
              percent: Math.round((count / book.chapterCount) * 100),
            })}
            onPress={() =>
              router.navigate({
                pathname: '/bible',
                params: { book: book.slug, chapter: '1', verse: '1' },
              })
            }
          />
        );
      })}
    </Screen>
  );
}
