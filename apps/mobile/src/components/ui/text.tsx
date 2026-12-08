import type { ComponentRef, Ref } from 'react';
import { Text as NativeText, type TextProps } from 'react-native';
import { useTheme, useTypography } from '../../design-system/theme-provider';

type Variant = 'body' | 'title' | 'heading' | 'caption' | 'label';
export function Text({
  variant = 'body',
  tone = 'primary',
  style,
  ...props
}: TextProps & {
  ref?: Ref<ComponentRef<typeof NativeText>>;
  variant?: Variant;
  tone?: 'primary' | 'secondary' | 'accent';
}) {
  const { colors, preferences } = useTheme();
  const fonts = useTypography();
  const scale = { body: 1, title: 1.85, heading: 1.25, caption: 0.75, label: 0.85 };
  const size = preferences.fontSize * scale[variant];
  return (
    <NativeText
      {...props}
      allowFontScaling
      style={[
        {
          color:
            tone === 'primary'
              ? colors.text
              : tone === 'secondary'
                ? colors.secondary
                : colors.accent,
          fontFamily: variant === 'label' || variant === 'heading' ? fonts.semibold : fonts.regular,
          fontSize: size,
          lineHeight: size * preferences.lineHeight,
          flexShrink: 1,
        },
        style,
      ]}
    />
  );
}
