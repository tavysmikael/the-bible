import type { Preferences } from '../stores/preferences-store';

export const lightPrimitives = {
  bg: '#faf8f3',
  surface: '#f2eee4',
  text: '#2b2620',
  muted: '#7a7166',
  border: '#e2dccd',
};
export const themes = {
  light: {
    ...lightPrimitives,
    secondary: '#6d6257',
    accent: '#425d49',
    onAccent: '#ffffff',
    warning: '#75502d',
    selection: '#e4e9df',
    strongBorder: '#8a8175',
  },
  dark: {
    bg: '#191b19',
    surface: '#242923',
    text: '#f5f0e5',
    muted: '#c5bfb2',
    border: '#41483f',
    secondary: '#c5bfb2',
    accent: '#c0d7b9',
    onAccent: '#182318',
    warning: '#efc38e',
    selection: '#344332',
    strongBorder: '#9d9f92',
  },
  parchment: {
    bg: '#f2e4c8',
    surface: '#e9d6b1',
    text: '#382a1b',
    muted: '#604c35',
    border: '#c8b18a',
    secondary: '#604c35',
    accent: '#4c5535',
    onAccent: '#fff9eb',
    warning: '#704323',
    selection: '#d9cba7',
    strongBorder: '#8a704b',
  },
};
export type ThemeName = keyof typeof themes;
export type Theme = { [K in keyof typeof themes.light]: string };
export function resolveTheme(
  mode: Preferences['theme'],
  system: string | null | undefined,
): ThemeName {
  return mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
}
export const tokens = {
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 },
  radius: { sm: 8, md: 16, lg: 24 },
  touchTarget: 48,
  maxWidth: 680,
};
export const fontFamilies = {
  garamond: { regular: 'EBGaramond_400Regular', semibold: 'EBGaramond_600SemiBold' },
  lora: { regular: 'Lora_400Regular', semibold: 'Lora_600SemiBold' },
  crimson: { regular: 'CrimsonPro_400Regular', semibold: 'CrimsonPro_600SemiBold' },
};
