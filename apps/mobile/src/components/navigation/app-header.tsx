import type { ComponentRef } from 'react';
import { useRef } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Menu from 'lucide-react-native/icons/menu';
import { useTranslation } from 'react-i18next';
import type { DrawerHeaderProps } from 'expo-router/drawer';
import { useTheme } from '../../design-system/theme-provider';
import { Text } from '../ui/text';
import { Avatar } from '../ui/avatar';
import { usePanels } from './panels';
import { OfflineBanner } from '../../providers/connectivity';

export function AppHeader({ navigation, options }: DrawerHeaderProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const open = usePanels();
  const profileRef = useRef<ComponentRef<typeof View>>(null);
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ backgroundColor: colors.bg }}>
      <View style={[styles.header, { borderColor: colors.border }]}>
        <Pressable
          accessibilityLabel={t('openMenu')}
          accessibilityRole="button"
          onPress={() => navigation.toggleDrawer()}
          style={styles.icon}
        >
          <Menu size={24} color={colors.text} accessible={false} />
        </Pressable>
        <Text variant="label" accessibilityRole="header" style={{ flex: 1 }}>
          {options.title ?? t('appName')}
        </Text>
        <Avatar
          ref={profileRef}
          label={t('openProfile')}
          onPress={() => open('profile', profileRef)}
        />
      </View>
      <OfflineBanner />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
  },
  icon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
