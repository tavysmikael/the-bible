import { useReaderChrome } from '../../features/bible/chrome';
import { View, Pressable } from 'react-native';
import type { ComponentProps } from 'react';
import { Tabs } from 'expo-router';
import BookOpen from 'lucide-react-native/icons/book-open';
import Home from 'lucide-react-native/icons/home';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import NotebookPen from 'lucide-react-native/icons/notebook-pen';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../design-system/theme-provider';
import { Text } from '../ui/text';

type Props = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];
const icons = { index: Home, bible: BookOpen, cici: MessageCircle, study: NotebookPen };
export function AppTabBar({ state, emitter, navigateToTab, insets }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { immersive } = useReaderChrome();
  if (immersive) return null;
  return (
    <View
      style={{
        backgroundColor: colors.bg,
        paddingBottom: Math.max(insets.bottom, 8),
        paddingTop: 8,
        flexDirection: 'row',
        borderTopWidth: 1,
        borderColor: colors.border,
      }}
    >
      {state.routes.map((route, index) => {
        const selected = index === state.index;
        const Icon = icons[route.name as keyof typeof icons] ?? BookOpen;
        const label = t(route.name === 'index' ? 'home' : route.name);
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={() => {
              const event = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!selected && !event.defaultPrevented) navigateToTab(route.key);
            }}
            onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
            style={{
              flex: 1,
              minHeight: 48,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 4,
              gap: 2,
              backgroundColor: selected ? colors.selection : colors.bg,
              borderRadius: 12,
            }}
          >
            <Icon
              size={22}
              color={selected ? colors.accent : colors.secondary}
              accessible={false}
            />
            <Text
              variant="caption"
              style={{ color: selected ? colors.accent : colors.secondary, textAlign: 'center' }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
