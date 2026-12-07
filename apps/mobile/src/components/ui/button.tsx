import { Pressable, StyleSheet, type PressableProps, View } from 'react-native';
import type { ReactNode } from 'react';
import { useTheme } from '../../design-system/theme-provider';
import { tokens } from '../../design-system/themes';
import { Text } from './text';

export function Button({
  label,
  variant = 'primary',
  icon,
  style,
  disabled,
  ...props
}: Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  variant?: 'primary' | 'quiet';
  icon?: ReactNode;
  style?: import('react-native').StyleProp<import('react-native').ViewStyle>;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      {...props}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? label}
      accessibilityState={{ disabled: disabled ?? false, ...props.accessibilityState }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: variant === 'primary' ? colors.accent : 'transparent',
          borderColor: disabled ? colors.border : colors.strongBorder,
          borderWidth: variant === 'quiet' ? 1 : 0,
          opacity: pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      {icon && <View accessible={false}>{icon}</View>}
      <Text
        variant="label"
        style={{
          color: variant === 'primary' ? colors.onAccent : colors.text,
          textAlign: 'center',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  button: {
    minHeight: tokens.touchTarget,
    minWidth: tokens.touchTarget,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: tokens.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
});
