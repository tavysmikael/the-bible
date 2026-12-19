import { ContinueReading, HistoryList, Ribbons } from '../../features/history/history-ui';
import type { ComponentRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRef } from 'react';
import { View } from 'react-native';
import { DrawerContentScrollView, type DrawerContentComponentProps } from 'expo-router/drawer';
import { usePathname, useRouter, type Href } from 'expo-router';
import BookOpen from 'lucide-react-native/icons/book-open';
import Home from 'lucide-react-native/icons/home';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import NotebookPen from 'lucide-react-native/icons/notebook-pen';
import Settings from 'lucide-react-native/icons/settings';
import Palette from 'lucide-react-native/icons/palette';
import Type from 'lucide-react-native/icons/type';
import Info from 'lucide-react-native/icons/info';
import Heart from 'lucide-react-native/icons/heart';
import X from 'lucide-react-native/icons/x';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../design-system/theme-provider';
import { Text } from '../ui/text';
import { ListRow } from '../ui/list-row';
import { Button } from '../ui/button';
import { usePanels } from './panels';

export function AppDrawerContent(props: DrawerContentComponentProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const open = usePanels();
  const themeRef = useRef<ComponentRef<typeof View>>(null);
  const fontRef = useRef<ComponentRef<typeof View>>(null);
  const navigate = (href: Href) => {
    props.navigation.closeDrawer();
    router.navigate(href);
  };
  const routes = [
    { key: 'home', href: '/' as const, icon: Home },
    { key: 'bible', href: '/bible' as const, icon: BookOpen },
    { key: 'cici', href: '/cici' as const, icon: MessageCircle },
    { key: 'study', href: '/study' as const, icon: NotebookPen },
  ];
  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 16,
        gap: 24,
        backgroundColor: colors.bg,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Text variant="heading" style={{ flex: 1 }}>
          {t('appName')}
        </Text>
        <Button
          label={t('close')}
          accessibilityLabel={t('closeMenu')}
          variant="quiet"
          icon={<X size={16} color={colors.text} />}
          onPress={() => props.navigation.closeDrawer()}
        />
      </View>
      <View>
        <Text variant="caption" tone="secondary">
          {t('navigation')}
        </Text>
        {routes.map(({ key, href, icon: Icon }) => (
          <ListRow
            key={key}
            title={t(key)}
            selected={path === href}
            icon={<Icon size={20} color={colors.text} />}
            onPress={() => navigate(href)}
          />
        ))}
      </View>
      <View style={{ gap: 8 }}>
        <Text variant="label" accessibilityRole="header">
          {t('continueReading')}
        </Text>
        <ContinueReading onNavigate={navigate} />
      </View>
      <View>
        <Text variant="label" accessibilityRole="header">
          {t('recents')}
        </Text>
        <HistoryList compact onNavigate={navigate} />
        <Ribbons onNavigate={navigate} />
        <ListRow title={t('history')} onPress={() => navigate('/history')} />
        <ListRow title={t('progress')} onPress={() => navigate('/progress')} />
      </View>
      <View style={{ gap: 8 }}>
        <Text variant="label" accessibilityRole="header">
          {t('conversations')}
        </Text>
        <Text variant="caption" tone="secondary">
          {t('noConversations')}
        </Text>
      </View>
      <View
        style={{ marginTop: 'auto', borderTopWidth: 1, borderColor: colors.border, paddingTop: 12 }}
      >
        <ListRow
          ref={themeRef}
          title={t('theme')}
          icon={<Palette size={20} color={colors.text} />}
          onPress={() => open('theme', themeRef)}
        />
        <ListRow
          ref={fontRef}
          title={t('font')}
          icon={<Type size={20} color={colors.text} />}
          onPress={() => open('font', fontRef)}
        />
        <ListRow
          title={t('settings')}
          icon={<Settings size={20} color={colors.text} />}
          onPress={() => navigate('/settings')}
        />
        <ListRow
          title={t('creditsTitle')}
          icon={<Info size={20} color={colors.text} />}
          onPress={() => navigate('/credits')}
        />
        <ListRow
          title={t('support')}
          icon={<Heart size={20} color={colors.text} />}
          onPress={() => navigate('/support')}
        />
      </View>
    </DrawerContentScrollView>
  );
}
