import type { ComponentRef } from 'react';
import type { Ref } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import UserRound from 'lucide-react-native/icons/user-round';
import { useTheme } from '../../design-system/theme-provider';
export function Avatar({
  label,
  onPress,
  ref,
}: {
  ref?: Ref<ComponentRef<typeof View>>;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.avatar, { borderColor: colors.strongBorder }]}
    >
      <UserRound size={20} color={colors.text} accessible={false} />
    </Pressable>
  );
}
const styles = StyleSheet.create({
  avatar: {
    minWidth: 48,
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
