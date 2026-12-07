import { resolveTheme, themes } from './themes';

function luminance(hex: string) {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return (channels[0] ?? 0) * 0.2126 + (channels[1] ?? 0) * 0.7152 + (channels[2] ?? 0) * 0.0722;
}
function contrast(a: string, b: string) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
it.each(Object.entries(themes))(
  'tema %s mantém texto WCAG AA em todos os fundos usados',
  (_name, theme) => {
    for (const foreground of [theme.text, theme.secondary, theme.accent, theme.warning]) {
      for (const background of [theme.bg, theme.surface, theme.selection])
        expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(theme.onAccent, theme.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme.strongBorder, theme.bg)).toBeGreaterThanOrEqual(3);
  },
);
it('segue o tema do sistema e mantém escolhas explícitas', () => {
  expect(resolveTheme('system', 'dark')).toBe('dark');
  expect(resolveTheme('system', null)).toBe('light');
  expect(resolveTheme('light', 'dark')).toBe('light');
  expect(resolveTheme('parchment', 'dark')).toBe('parchment');
});
