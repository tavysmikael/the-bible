import { View, StyleSheet, type ViewProps } from 'react-native';
import { useTheme } from '../../design-system/theme-provider';
import { tokens } from '../../design-system/themes';
export function Card({ style, ...props }: ViewProps) {
  const { colors } = useTheme();
  return (
    <View
      {...props}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style]}
    />
  );
}
const styles = StyleSheet.create({
  card: { padding: tokens.spacing.lg, borderRadius: tokens.radius.md, borderWidth: 1, gap: 12 },
});
