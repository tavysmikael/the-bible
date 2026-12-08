import { View } from 'react-native';
import { useTheme } from '../../design-system/theme-provider';
export function Skeleton({ label }: { label: string }) {
  const { colors } = useTheme();
  // Sem animação contínua: respeita movimento reduzido e economiza bateria.
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={{ gap: 10, paddingVertical: 8 }}
    >
      <View style={{ height: 16, width: '72%', borderRadius: 8, backgroundColor: colors.border }} />
      <View style={{ height: 16, width: '95%', borderRadius: 8, backgroundColor: colors.border }} />
    </View>
  );
}
