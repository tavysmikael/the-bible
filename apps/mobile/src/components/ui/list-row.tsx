import type { ComponentRef } from 'react';
import { Pressable, View, StyleSheet, type PressableProps } from 'react-native';
import type { ReactNode, Ref } from 'react';
import { useTheme } from '../../design-system/theme-provider';
import { Text } from './text';
export function ListRow({
  title,
  description,
  icon,
  selected,
  ref,
  ...props
}: Omit<PressableProps, 'children'> & {
  ref?: Ref<ComponentRef<typeof View>>;
  title: string;
  description?: string;
  icon?: ReactNode;
  selected?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      {...props}
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? title}
      accessibilityState={{ selected: selected ?? false }}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: selected ? colors.selection : 'transparent',
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      {icon && (
        <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {icon}
        </View>
      )}
      <View style={styles.words}>
        <Text variant="label">{title}</Text>
        {description && (
          <Text variant="caption" tone="secondary">
            {description}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  row: {
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
  },
  words: { flex: 1 },
});
