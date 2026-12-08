import { View } from 'react-native';
import BookOpen from 'lucide-react-native/icons/book-open';
import { useTheme } from '../../design-system/theme-provider';
import { Text } from './text';
export function EmptyState({
  title,
  description,
  compact = false,
}: {
  title: string;
  description: string;
  compact?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 12, paddingVertical: compact ? 8 : 32 }}>
      {!compact && <BookOpen size={32} color={colors.accent} accessible={false} />}
      <Text variant={compact ? 'label' : 'heading'} accessibilityRole="header">
        {title}
      </Text>
      <Text variant={compact ? 'caption' : 'body'} tone="secondary">
        {description}
      </Text>
    </View>
  );
}
