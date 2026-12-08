import { createContext, useContext, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';
import { defaultPreferences, type Preferences } from '../stores/preferences-store';
import { fontFamilies, resolveTheme, themes, type Theme, type ThemeName } from './themes';

interface ThemeContextValue {
  colors: Theme;
  name: ThemeName;
  preferences: Preferences;
  fontsAvailable: boolean;
}
const ThemeContext = createContext<ThemeContextValue>({
  colors: themes.light,
  name: 'light',
  preferences: defaultPreferences,
  fontsAvailable: false,
});
export function ThemeProvider({
  children,
  preferences,
  fontsAvailable = true,
}: PropsWithChildren<{
  preferences: Preferences;
  fontsAvailable?: boolean;
}>) {
  const system = useColorScheme();
  const name = resolveTheme(preferences.theme, system);
  return (
    <ThemeContext value={{ colors: themes[name], name, preferences, fontsAvailable }}>
      {children}
    </ThemeContext>
  );
}
export const useTheme = () => useContext(ThemeContext);
export function useTypography() {
  const { preferences, fontsAvailable } = useTheme();
  const family = fontFamilies[preferences.font];
  return {
    regular: fontsAvailable ? family.regular : undefined,
    semibold: fontsAvailable ? family.semibold : undefined,
  };
}
