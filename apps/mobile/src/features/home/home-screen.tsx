import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { BibleApiClient } from '../../api/client';

interface HomeScreenProps {
  client: BibleApiClient | null;
}

export function HomeScreen({ client }: HomeScreenProps) {
  const { t } = useTranslation();
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => {
      if (!client) throw new Error('MISSING_API_URL');
      return client.getHealth();
    },
    enabled: client !== null,
  });
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brand}>
          <View
            style={styles.mark}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Text style={styles.markText}>B</Text>
          </View>
          <Text style={styles.brandText}>{t('appName')}</Text>
        </View>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>{t('eyebrow')}</Text>
          <Text accessibilityRole="header" style={styles.title}>
            {t('title')}
          </Text>
          <Text style={styles.description}>{t('description')}</Text>
        </View>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.cardTitle}>
            {t('foundation')}
          </Text>
          <Text style={styles.body}>{t('foundationDescription')}</Text>
          <View style={styles.divider} />
          <View accessibilityLiveRegion="polite" accessibilityRole="text" style={styles.status}>
            {client && health.isPending ? (
              <ActivityIndicator color="#425d49" />
            ) : (
              <View
                style={[styles.dot, health.isSuccess ? styles.dotSuccess : styles.dotWaiting]}
              />
            )}
            <Text style={styles.statusText}>
              {!client
                ? t('configurationError')
                : health.isSuccess
                  ? t('connected')
                  : health.isPending
                    ? t('connecting')
                    : t('unavailable')}
            </Text>
          </View>
          {(!client || health.isError) && (
            <Text style={styles.help}>
              {!client ? t('configurationHelp') : t('connectionHelp')}
            </Text>
          )}
          {client && health.isError && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('retryLabel')}
              style={styles.button}
              onPress={() => {
                void health.refetch();
              }}
            >
              <Text style={styles.buttonText}>{t('retry')}</Text>
            </Pressable>
          )}
        </View>
        <View style={styles.footer}>
          <Text style={styles.credits}>{t('credits')}</Text>
          <Text style={styles.authors}>{t('authors')}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#faf8f3' },
  content: {
    flexGrow: 1,
    padding: 28,
    paddingTop: 20,
    maxWidth: 620,
    width: '100%',
    alignSelf: 'center',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mark: {
    width: 40,
    height: 44,
    backgroundColor: '#2b2620',
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markText: { fontFamily: 'serif', color: '#faf8f3', fontSize: 26 },
  brandText: { color: '#2b2620', fontSize: 18, fontWeight: '600', flexShrink: 1 },
  hero: { marginTop: 72, marginBottom: 36 },
  eyebrow: {
    color: '#6d6257',
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: '600',
    marginBottom: 18,
  },
  title: { fontFamily: 'serif', color: '#2b2620', fontSize: 42, marginBottom: 18 },
  description: { color: '#6d6257', fontSize: 18, lineHeight: 28 },
  card: {
    backgroundColor: '#f2eee4',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2dccd',
    padding: 24,
  },
  cardTitle: { fontFamily: 'serif', fontSize: 25, color: '#2b2620', marginBottom: 12 },
  body: { fontSize: 16, lineHeight: 25, color: '#6d6257' },
  divider: { height: 1, backgroundColor: '#d8d0c0', marginVertical: 24 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statusText: { fontSize: 15, color: '#2b2620', fontWeight: '600', flexShrink: 1 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotSuccess: { backgroundColor: '#425d49' },
  dotWaiting: { backgroundColor: '#796040' },
  help: { color: '#6d6257', fontSize: 14, lineHeight: 22, marginTop: 14 },
  button: {
    backgroundColor: '#2b2620',
    borderRadius: 8,
    minHeight: 48,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginTop: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#faf8f3', textAlign: 'center' },
  footer: { marginTop: 'auto', paddingTop: 48, paddingBottom: 12 },
  credits: { color: '#6d6257', fontSize: 12, textAlign: 'center', lineHeight: 20 },
  authors: { color: '#6d6257', fontSize: 12, textAlign: 'center', lineHeight: 20 },
});
