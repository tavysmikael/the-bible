import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import { translation } from './pt-BR';

export const ptBR = { translation };
// Novos idiomas entram como recursos próprios; nenhum texto depende do locale do SO.
void i18n.use(initReactI18next).init({
  resources: { 'pt-BR': ptBR },
  lng: getLocales()[0]?.languageTag ?? 'pt-BR',
  supportedLngs: ['pt-BR'],
  fallbackLng: 'pt-BR',
  initAsync: false,
  interpolation: { escapeValue: false },
});
export default i18n;
